import { clerkClient } from '@clerk/nextjs/server';
import { hasActiveStripeProSubscription } from './stripePro.ts';
import {
  claimPendingWhopProForClerkUser,
  type ClerkProUser,
  type WhopEntitlement,
  type WhopEntitlementDeps,
  type WhopEntitlementStore,
} from './whopEntitlements.ts';
import { normalizeEmail } from './whopConfig.ts';

type EntitlementRow = {
  email: string | null;
  membership_id: string;
  plan_id: string | null;
  product_id: string | null;
  whop_user_id: string | null;
  member_id: string | null;
  manage_url: string | null;
  status: WhopEntitlement['status'];
  clerk_user_id: string | null;
};

function fromRow(row: EntitlementRow): WhopEntitlement {
  return {
    email: row.email,
    membershipId: row.membership_id,
    planId: row.plan_id,
    productId: row.product_id,
    whopUserId: row.whop_user_id,
    memberId: row.member_id,
    manageUrl: row.manage_url,
    status: row.status,
    clerkUserId: row.clerk_user_id,
  };
}

async function getAdmin() {
  const { supabaseAdmin } = await import('./supabaseAdmin.ts');
  return supabaseAdmin;
}

export function createSupabaseWhopStore(): WhopEntitlementStore {
  return {
    async hasProcessedEvent(webhookId) {
      const supabase = await getAdmin();
      const { data, error } = await supabase
        .from('whop_webhook_events')
        .select('webhook_id')
        .eq('webhook_id', webhookId)
        .maybeSingle();
      if (error) throw error;
      return Boolean(data);
    },
    async markEventProcessed(webhookId, eventType) {
      const supabase = await getAdmin();
      const { error } = await supabase.from('whop_webhook_events').upsert(
        {
          webhook_id: webhookId,
          event_type: eventType,
        },
        { onConflict: 'webhook_id' }
      );
      if (error) throw error;
    },
    async getByMembershipId(membershipId) {
      const supabase = await getAdmin();
      const { data, error } = await supabase
        .from('whop_pro_entitlements')
        .select(
          'email, membership_id, plan_id, product_id, whop_user_id, member_id, manage_url, status, clerk_user_id'
        )
        .eq('membership_id', membershipId)
        .maybeSingle();
      if (error) throw error;
      return data ? fromRow(data as EntitlementRow) : null;
    },
    async listClaimableByEmail(email) {
      const supabase = await getAdmin();
      const { data, error } = await supabase
        .from('whop_pro_entitlements')
        .select(
          'email, membership_id, plan_id, product_id, whop_user_id, member_id, manage_url, status, clerk_user_id'
        )
        .eq('email', email)
        .in('status', ['pending', 'active']);
      if (error) throw error;
      return ((data || []) as EntitlementRow[]).map(fromRow);
    },
    async listActiveByClerkUserId(clerkUserId) {
      const supabase = await getAdmin();
      const { data, error } = await supabase
        .from('whop_pro_entitlements')
        .select(
          'email, membership_id, plan_id, product_id, whop_user_id, member_id, manage_url, status, clerk_user_id'
        )
        .eq('clerk_user_id', clerkUserId)
        .eq('status', 'active');
      if (error) throw error;
      return ((data || []) as EntitlementRow[]).map(fromRow);
    },
    async upsertEntitlement(row) {
      const supabase = await getAdmin();
      const { error } = await supabase.from('whop_pro_entitlements').upsert(
        {
          email: row.email,
          membership_id: row.membershipId,
          plan_id: row.planId,
          product_id: row.productId,
          whop_user_id: row.whopUserId,
          member_id: row.memberId,
          manage_url: row.manageUrl,
          status: row.status,
          clerk_user_id: row.clerkUserId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'membership_id' }
      );
      if (error) throw error;
    },
  };
}

function clerkEmails(user: {
  emailAddresses: Array<{
    emailAddress: string;
    verification?: { status?: string | null } | null;
  }>;
}): string[] {
  const emails = user.emailAddresses
    .map((entry) => normalizeEmail(entry.emailAddress))
    .filter((email): email is string => Boolean(email));
  return [...new Set(emails)];
}

async function toClerkProUser(userId: string): Promise<ClerkProUser | null> {
  const clerk = await clerkClient();
  try {
    const user = await clerk.users.getUser(userId);
    return {
      id: user.id,
      emails: clerkEmails(user),
      isPro: user.privateMetadata?.isPro === true,
      stripeCustomerId:
        typeof user.privateMetadata?.stripeCustomerId === 'string'
          ? user.privateMetadata.stripeCustomerId
          : null,
      whopMembershipId:
        typeof user.privateMetadata?.whopMembershipId === 'string'
          ? user.privateMetadata.whopMembershipId
          : null,
    };
  } catch {
    return null;
  }
}

async function lookupBuyerEmail({
  memberId,
}: {
  memberId?: string | null;
  membershipId?: string | null;
}): Promise<string | null> {
  const apiKey = process.env.WHOP_API_KEY?.trim();
  if (!apiKey || !memberId) return null;

  const response = await fetch(`https://api.whop.com/api/v1/members/${memberId}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });
  if (!response.ok) return null;
  const body = (await response.json()) as { email?: unknown };
  return typeof body.email === 'string' ? body.email : null;
}

export function createWhopRuntimeDeps(): WhopEntitlementDeps {
  return {
    store: createSupabaseWhopStore(),
    async findClerkUsersByEmail(email) {
      const clerk = await clerkClient();
      const result = await clerk.users.getUserList({
        emailAddress: [email],
        limit: 10,
      });
      return result.data.map((user) => ({
        id: user.id,
        emails: clerkEmails(user),
        isPro: user.privateMetadata?.isPro === true,
        stripeCustomerId:
          typeof user.privateMetadata?.stripeCustomerId === 'string'
            ? user.privateMetadata.stripeCustomerId
            : null,
        whopMembershipId:
          typeof user.privateMetadata?.whopMembershipId === 'string'
            ? user.privateMetadata.whopMembershipId
            : null,
      }));
    },
    getClerkUser: toClerkProUser,
    async setClerkProState(userId, state) {
      const clerk = await clerkClient();
      await clerk.users.updateUserMetadata(userId, {
        privateMetadata: {
          isPro: state.isPro,
          ...(state.whopMembershipId
            ? { whopMembershipId: state.whopMembershipId }
            : {}),
          ...(state.billingProvider
            ? { billingProvider: state.billingProvider }
            : { billingProvider: null }),
        },
      });
    },
    async hasActiveStripePro(user) {
      return hasActiveStripeProSubscription({
        clerkUserId: user.id,
        stripeCustomerId: user.stripeCustomerId,
        emails: user.emails,
      });
    },
    lookupBuyerEmail,
  };
}

export async function syncWhopProForSignedInUser(userId: string): Promise<boolean> {
  try {
    return await claimPendingWhopProForClerkUser(userId, createWhopRuntimeDeps());
  } catch (error) {
    console.error('Whop pending entitlement claim failed:', error);
    const user = await toClerkProUser(userId);
    return user?.isPro === true;
  }
}

export async function getWhopManageUrlForClerkUser(
  userId: string
): Promise<string | null> {
  try {
    const store = createSupabaseWhopStore();
    const rows = await store.listActiveByClerkUserId(userId);
    const withUrl = rows.find((row) => row.manageUrl);
    if (withUrl?.manageUrl) return withUrl.manageUrl;
    if (rows.length > 0) return 'https://whop.com/orders';
    return null;
  } catch (error) {
    console.error('Whop manage URL lookup failed:', error);
    return null;
  }
}
