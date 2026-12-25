import { getWhopProConfig, normalizeEmail, type WhopProConfig } from './whopConfig.ts';

export type WhopEntitlementStatus = 'pending' | 'active' | 'revoked';

export type WhopEntitlement = {
  email: string | null;
  membershipId: string;
  planId: string | null;
  productId: string | null;
  whopUserId: string | null;
  memberId: string | null;
  manageUrl: string | null;
  status: WhopEntitlementStatus;
  clerkUserId: string | null;
};

export type ClerkProUser = {
  id: string;
  emails: string[];
  isPro: boolean;
  stripeCustomerId?: string | null;
  whopMembershipId?: string | null;
};

export type WhopEntitlementStore = {
  hasProcessedEvent(webhookId: string): Promise<boolean>;
  markEventProcessed(webhookId: string, eventType: string): Promise<void>;
  getByMembershipId(membershipId: string): Promise<WhopEntitlement | null>;
  listClaimableByEmail(email: string): Promise<WhopEntitlement[]>;
  listActiveByClerkUserId(clerkUserId: string): Promise<WhopEntitlement[]>;
  upsertEntitlement(row: WhopEntitlement): Promise<void>;
};

export type WhopEntitlementDeps = {
  store: WhopEntitlementStore;
  findClerkUsersByEmail(email: string): Promise<ClerkProUser[]>;
  getClerkUser(userId: string): Promise<ClerkProUser | null>;
  setClerkProState(
    userId: string,
    state: {
      isPro: boolean;
      whopMembershipId?: string | null;
      billingProvider?: 'whop' | 'stripe' | null;
    }
  ): Promise<void>;
  hasActiveStripePro(user: ClerkProUser): Promise<boolean>;
  lookupBuyerEmail?(input: {
    memberId?: string | null;
    membershipId?: string | null;
  }): Promise<string | null>;
  config?: WhopProConfig;
};

export type WhopEventResult = {
  handled: boolean;
  action: 'ignored' | 'granted' | 'pending' | 'revoked' | 'kept_stripe' | 'duplicate';
  reason?: string;
};

const ACTIVE_MEMBERSHIP_STATUSES = new Set(['active', 'trialing', 'past_due']);
const INACTIVE_MEMBERSHIP_STATUSES = new Set(['canceled', 'expired']);

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonRecord)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function nestedId(value: unknown): string | null {
  const record = asRecord(value);
  return asString(record?.id) || asString(value);
}

export function extractWhopEventType(event: JsonRecord): string {
  return (
    asString(event.type) ||
    asString(event.action) ||
    asString(event.event) ||
    ''
  );
}

export function extractBuyerEmail(data: JsonRecord): string | null {
  const user = asRecord(data.user);
  const member = asRecord(data.member);
  return (
    normalizeEmail(asString(data.customer_email)) ||
    normalizeEmail(asString(data.email)) ||
    normalizeEmail(asString(data.user_email)) ||
    normalizeEmail(asString(user?.email)) ||
    normalizeEmail(asString(member?.email))
  );
}

export function extractPlanId(data: JsonRecord): string | null {
  const lineItems = Array.isArray(data.line_items) ? data.line_items : [];
  const firstLine = asRecord(lineItems[0]);
  return (
    asString(data.variant_id) ||
    asString(data.plan_id) ||
    nestedId(data.plan) ||
    nestedId(data.variant) ||
    asString(firstLine?.variant_id) ||
    nestedId(firstLine?.plan) ||
    nestedId(firstLine?.variant)
  );
}

export function extractProductId(data: JsonRecord): string | null {
  const lineItems = Array.isArray(data.line_items) ? data.line_items : [];
  const firstLine = asRecord(lineItems[0]);
  return (
    asString(data.product_id) ||
    nestedId(data.product) ||
    asString(firstLine?.product_id) ||
    nestedId(firstLine?.product)
  );
}

export function extractMembershipId(data: JsonRecord): string | null {
  return (
    asString(data.membership_id) ||
    (asString(data.id)?.startsWith('mem_') ? asString(data.id) : null) ||
    nestedId(data.membership)
  );
}

export function extractCompanyId(event: JsonRecord, data: JsonRecord): string | null {
  const account = asRecord(data.account) || asRecord(data.company);
  return (
    asString(event.account_id) ||
    asString(event.company_id) ||
    asString(data.account_id) ||
    asString(data.company_id) ||
    asString(account?.id)
  );
}

export function isWhopProPurchase(
  data: JsonRecord,
  config: WhopProConfig = getWhopProConfig()
): boolean {
  const planId = extractPlanId(data);
  const productId = extractProductId(data);

  // The live Whop product also sells Starter Pack and Done-For-You.
  // Only the $19/month Pro plan unlocks in-app Pro.
  if (!planId || planId !== config.planId) return false;
  if (productId && productId !== config.productId) return false;
  return true;
}

function membershipIsActive(status: string | null, eventType: string): boolean {
  if (eventType === 'membership.deactivated' || eventType === 'membership.went_invalid') {
    return false;
  }
  if (status && INACTIVE_MEMBERSHIP_STATUSES.has(status)) return false;
  if (status && ACTIVE_MEMBERSHIP_STATUSES.has(status)) return true;
  if (
    eventType === 'membership.activated' ||
    eventType === 'membership.went_valid' ||
    eventType === 'payment.succeeded'
  ) {
    return true;
  }
  return false;
}

function membershipIsInactive(status: string | null, eventType: string): boolean {
  if (eventType === 'membership.deactivated' || eventType === 'membership.went_invalid') {
    return true;
  }
  return Boolean(status && INACTIVE_MEMBERSHIP_STATUSES.has(status));
}

async function resolveEmail(
  data: JsonRecord,
  existing: WhopEntitlement | null,
  deps: WhopEntitlementDeps
): Promise<string | null> {
  const fromPayload = extractBuyerEmail(data);
  if (fromPayload) return fromPayload;
  if (existing?.email) return existing.email;
  if (!deps.lookupBuyerEmail) return null;
  return normalizeEmail(
    await deps.lookupBuyerEmail({
      memberId: asString(data.member_id) || existing?.memberId,
      membershipId: extractMembershipId(data) || existing?.membershipId,
    })
  );
}

async function grantOrPend(
  entitlement: WhopEntitlement,
  deps: WhopEntitlementDeps
): Promise<WhopEventResult> {
  if (!entitlement.email) {
    await deps.store.upsertEntitlement({
      ...entitlement,
      status: 'pending',
    });
    return {
      handled: true,
      action: 'pending',
      reason: 'Buyer email was not available yet.',
    };
  }

  const users = await deps.findClerkUsersByEmail(entitlement.email);
  if (users.length === 0) {
    await deps.store.upsertEntitlement({
      ...entitlement,
      status: 'pending',
      clerkUserId: null,
    });
    return { handled: true, action: 'pending' };
  }

  for (const user of users) {
    await deps.setClerkProState(user.id, {
      isPro: true,
      whopMembershipId: entitlement.membershipId,
      billingProvider: user.stripeCustomerId ? 'stripe' : 'whop',
    });
  }

  await deps.store.upsertEntitlement({
    ...entitlement,
    status: 'active',
    clerkUserId: users[0]?.id || null,
  });
  return { handled: true, action: 'granted' };
}

async function revokeIfNeeded(
  entitlement: WhopEntitlement,
  deps: WhopEntitlementDeps
): Promise<WhopEventResult> {
  await deps.store.upsertEntitlement({
    ...entitlement,
    status: 'revoked',
  });

  const clerkIds = new Set<string>();
  if (entitlement.clerkUserId) clerkIds.add(entitlement.clerkUserId);
  if (entitlement.email) {
    const users = await deps.findClerkUsersByEmail(entitlement.email);
    for (const user of users) clerkIds.add(user.id);
  }

  let keptStripe = false;
  for (const clerkUserId of clerkIds) {
    const user = await deps.getClerkUser(clerkUserId);
    if (!user) continue;

    const otherActive = (await deps.store.listActiveByClerkUserId(clerkUserId)).filter(
      (row) => row.membershipId !== entitlement.membershipId
    );
    if (otherActive.length > 0) continue;

    const stripeActive = await deps.hasActiveStripePro(user);
    if (stripeActive) {
      keptStripe = true;
      await deps.setClerkProState(user.id, {
        isPro: true,
        whopMembershipId: entitlement.membershipId,
        billingProvider: 'stripe',
      });
      continue;
    }

    await deps.setClerkProState(user.id, {
      isPro: false,
      whopMembershipId: entitlement.membershipId,
      billingProvider: null,
    });
  }

  return {
    handled: true,
    action: keptStripe ? 'kept_stripe' : 'revoked',
  };
}

export async function processWhopEvent(
  event: JsonRecord,
  webhookId: string,
  deps: WhopEntitlementDeps
): Promise<WhopEventResult> {
  if (await deps.store.hasProcessedEvent(webhookId)) {
    return { handled: true, action: 'duplicate' };
  }

  const eventType = extractWhopEventType(event);
  const data = asRecord(event.data) || {};
  const config = deps.config || getWhopProConfig();
  const companyId = extractCompanyId(event, data);
  if (companyId && companyId !== config.companyId) {
    await deps.store.markEventProcessed(webhookId, eventType || 'unknown');
    return { handled: false, action: 'ignored', reason: 'Different Whop company.' };
  }

  const relevantEvents = new Set([
    'payment.succeeded',
    'membership.activated',
    'membership.deactivated',
    'membership.updated',
    'membership.went_valid',
    'membership.went_invalid',
  ]);
  if (!relevantEvents.has(eventType)) {
    await deps.store.markEventProcessed(webhookId, eventType || 'unknown');
    return { handled: false, action: 'ignored', reason: 'Unhandled event type.' };
  }

  if (!isWhopProPurchase(data, config)) {
    const membershipId = extractMembershipId(data);
    const existing = membershipId
      ? await deps.store.getByMembershipId(membershipId)
      : null;
    if (!existing) {
      await deps.store.markEventProcessed(webhookId, eventType);
      return {
        handled: false,
        action: 'ignored',
        reason: 'Not the Elua Pro plan.',
      };
    }
  }

  const membershipId = extractMembershipId(data);
  if (!membershipId) {
    await deps.store.markEventProcessed(webhookId, eventType);
    return {
      handled: false,
      action: 'ignored',
      reason: 'Missing membership ID.',
    };
  }

  const existing = await deps.store.getByMembershipId(membershipId);
  const email = await resolveEmail(data, existing, deps);
  const entitlement: WhopEntitlement = {
    email,
    membershipId,
    planId: extractPlanId(data) || existing?.planId || config.planId,
    productId: extractProductId(data) || existing?.productId || config.productId,
    whopUserId: asString(data.user_id) || nestedId(data.user) || existing?.whopUserId || null,
    memberId: asString(data.member_id) || nestedId(data.member) || existing?.memberId || null,
    manageUrl: asString(data.manage_url) || existing?.manageUrl || null,
    status: existing?.status || 'pending',
    clerkUserId: existing?.clerkUserId || null,
  };

  const status = asString(data.status);
  let result: WhopEventResult;
  if (membershipIsInactive(status, eventType)) {
    result = await revokeIfNeeded(entitlement, deps);
  } else if (membershipIsActive(status, eventType) || eventType === 'payment.succeeded') {
    result = await grantOrPend(entitlement, deps);
  } else {
    result = { handled: false, action: 'ignored', reason: 'Membership is not active.' };
  }

  await deps.store.markEventProcessed(webhookId, eventType);
  return result;
}

export async function claimPendingWhopProForClerkUser(
  userId: string,
  deps: WhopEntitlementDeps
): Promise<boolean> {
  const user = await deps.getClerkUser(userId);
  if (!user) return false;

  let claimed = false;
  for (const email of user.emails) {
    const normalized = normalizeEmail(email);
    if (!normalized) continue;
    const rows = await deps.store.listClaimableByEmail(normalized);
    for (const row of rows) {
      if (row.status === 'revoked') continue;
      await deps.setClerkProState(user.id, {
        isPro: true,
        whopMembershipId: row.membershipId,
        billingProvider: user.stripeCustomerId ? 'stripe' : 'whop',
      });
      await deps.store.upsertEntitlement({
        ...row,
        email: normalized,
        status: 'active',
        clerkUserId: user.id,
      });
      claimed = true;
    }
  }

  if (claimed) return true;
  const refreshed = await deps.getClerkUser(userId);
  return refreshed?.isPro === true;
}

export function createMemoryWhopStore(
  seed: WhopEntitlement[] = []
): WhopEntitlementStore & {
  events: Map<string, string>;
  entitlements: Map<string, WhopEntitlement>;
} {
  const events = new Map<string, string>();
  const entitlements = new Map<string, WhopEntitlement>();
  for (const row of seed) entitlements.set(row.membershipId, { ...row });

  return {
    events,
    entitlements,
    async hasProcessedEvent(webhookId) {
      return events.has(webhookId);
    },
    async markEventProcessed(webhookId, eventType) {
      events.set(webhookId, eventType);
    },
    async getByMembershipId(membershipId) {
      return entitlements.get(membershipId) || null;
    },
    async listClaimableByEmail(email) {
      return [...entitlements.values()].filter(
        (row) => row.email === email && (row.status === 'pending' || row.status === 'active')
      );
    },
    async listActiveByClerkUserId(clerkUserId) {
      return [...entitlements.values()].filter(
        (row) => row.clerkUserId === clerkUserId && row.status === 'active'
      );
    },
    async upsertEntitlement(row) {
      entitlements.set(row.membershipId, { ...row });
    },
  };
}
