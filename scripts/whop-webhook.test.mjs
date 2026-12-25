import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DEFAULT_WHOP_PRO_PLAN_ID,
  DEFAULT_WHOP_PRO_PRODUCT_ID,
} from '../lib/whopConfig.ts';
import {
  claimPendingWhopProForClerkUser,
  createMemoryWhopStore,
} from '../lib/whopEntitlements.ts';
import {
  signWhopWebhookPayload,
  verifyWhopWebhookSignature,
} from '../lib/whopSignature.ts';
import { handleWhopWebhookRequest } from '../lib/whopWebhook.ts';

const SECRET =
  'ws_0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
const DOC_PAYLOAD =
  '{"id":"msg_bQPHmO2eBnHYtWWuxAN9K3Xd","type":"payment.succeeded","api_version":"v1"}';
const DOC_ID = 'msg_bQPHmO2eBnHYtWWuxAN9K3Xd';
const DOC_TIMESTAMP = '1786381404';
const DOC_SIGNATURE = 'v1,046B11XXOpx7zrQSTM+XYW8FwYZ+NqHCuvMDAF5Wr/A=';

function makeUsers(initial = []) {
  const users = new Map(initial.map((user) => [user.id, { ...user }]));
  return {
    users,
    depsBase: {
      async findClerkUsersByEmail(email) {
        return [...users.values()].filter((user) => user.emails.includes(email));
      },
      async getClerkUser(userId) {
        return users.get(userId) || null;
      },
      async setClerkProState(userId, state) {
        const user = users.get(userId);
        if (!user) return;
        user.isPro = state.isPro;
        user.whopMembershipId = state.whopMembershipId || null;
        user.billingProvider = state.billingProvider || null;
      },
    },
  };
}

function signedHeaders(payload, id = 'msg_test_1', timestamp = String(Math.floor(Date.now() / 1000))) {
  return {
    'webhook-id': id,
    'webhook-timestamp': timestamp,
    'webhook-signature': signWhopWebhookPayload({
      payload,
      secret: SECRET,
      id,
      timestamp,
    }),
  };
}

function proMembership(overrides = {}) {
  return {
    id: 'mem_pro_1',
    status: 'active',
    variant_id: DEFAULT_WHOP_PRO_PLAN_ID,
    product_id: DEFAULT_WHOP_PRO_PRODUCT_ID,
    user_id: 'user_whop_1',
    member_id: 'mber_1',
    manage_url: 'https://whop.com/billing/manage/mber_1',
    user: { email: 'Buyer@Example.com' },
    account: { id: 'biz_kU5DmCj5ynVrUQ' },
    ...overrides,
  };
}

test('verifies the Whop docs example signature', () => {
  const verified = verifyWhopWebhookSignature({
    payload: DOC_PAYLOAD,
    secret: SECRET,
    headers: {
      'webhook-id': DOC_ID,
      'webhook-timestamp': DOC_TIMESTAMP,
      'webhook-signature': DOC_SIGNATURE,
    },
    toleranceSeconds: null,
  });
  assert.equal(verified.id, DOC_ID);
});

test('rejects an invalid signature', () => {
  assert.throws(
    () =>
      verifyWhopWebhookSignature({
        payload: DOC_PAYLOAD,
        secret: SECRET,
        headers: {
          'webhook-id': DOC_ID,
          'webhook-timestamp': DOC_TIMESTAMP,
          'webhook-signature': 'v1,AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
        },
        toleranceSeconds: null,
      }),
    /Invalid Whop webhook signature/
  );
});

test('webhook returns 500 when WHOP_WEBHOOK_SECRET is missing', async () => {
  const store = createMemoryWhopStore();
  const { depsBase } = makeUsers();
  const result = await handleWhopWebhookRequest({
    payload: DOC_PAYLOAD,
    headers: {
      'webhook-id': DOC_ID,
      'webhook-timestamp': DOC_TIMESTAMP,
      'webhook-signature': DOC_SIGNATURE,
    },
    secret: '',
    deps: {
      store,
      ...depsBase,
      async hasActiveStripePro() {
        return false;
      },
    },
  });
  assert.equal(result.status, 500);
  assert.match(String(result.body.error), /WHOP_WEBHOOK_SECRET is missing/);
});

test('webhook returns 401 for an invalid signature', async () => {
  const store = createMemoryWhopStore();
  const { depsBase } = makeUsers();
  const result = await handleWhopWebhookRequest({
    payload: DOC_PAYLOAD,
    headers: {
      'webhook-id': DOC_ID,
      'webhook-timestamp': String(Math.floor(Date.now() / 1000)),
      'webhook-signature': 'v1,not-a-real-signature',
    },
    secret: SECRET,
    deps: {
      store,
      ...depsBase,
      async hasActiveStripePro() {
        return false;
      },
    },
  });
  assert.equal(result.status, 401);
});

test('activates Pro immediately when the buyer already has an Elua account', async () => {
  const store = createMemoryWhopStore();
  const { users, depsBase } = makeUsers([
    {
      id: 'user_clerk_1',
      emails: ['buyer@example.com'],
      isPro: false,
    },
  ]);
  const payload = JSON.stringify({
    id: 'msg_activate_1',
    type: 'membership.activated',
    data: proMembership(),
  });
  const result = await handleWhopWebhookRequest({
    payload,
    headers: signedHeaders(payload, 'msg_activate_1'),
    secret: SECRET,
    deps: {
      store,
      ...depsBase,
      async hasActiveStripePro() {
        return false;
      },
    },
  });

  assert.equal(result.status, 200);
  assert.equal(result.body.action, 'granted');
  assert.equal(users.get('user_clerk_1')?.isPro, true);
  assert.equal(store.entitlements.get('mem_pro_1')?.status, 'active');
  assert.equal(store.entitlements.get('mem_pro_1')?.email, 'buyer@example.com');
});

test('stores a pending entitlement when the buyer has no Elua account yet', async () => {
  const store = createMemoryWhopStore();
  const { depsBase } = makeUsers();
  const payload = JSON.stringify({
    id: 'msg_pending_1',
    type: 'payment.succeeded',
    data: {
      id: 'pay_1',
      status: 'paid',
      membership_id: 'mem_pro_1',
      variant_id: DEFAULT_WHOP_PRO_PLAN_ID,
      product_id: DEFAULT_WHOP_PRO_PRODUCT_ID,
      customer_email: 'NewBuyer@Example.com',
    },
  });
  const result = await handleWhopWebhookRequest({
    payload,
    headers: signedHeaders(payload, 'msg_pending_1'),
    secret: SECRET,
    deps: {
      store,
      ...depsBase,
      async hasActiveStripePro() {
        return false;
      },
    },
  });

  assert.equal(result.status, 200);
  assert.equal(result.body.action, 'pending');
  assert.equal(store.entitlements.get('mem_pro_1')?.status, 'pending');
  assert.equal(store.entitlements.get('mem_pro_1')?.email, 'newbuyer@example.com');
});

test('claims pending Pro when the buyer later signs up with the same email', async () => {
  const store = createMemoryWhopStore([
    {
      email: 'newbuyer@example.com',
      membershipId: 'mem_pro_1',
      planId: DEFAULT_WHOP_PRO_PLAN_ID,
      productId: DEFAULT_WHOP_PRO_PRODUCT_ID,
      whopUserId: 'user_whop_1',
      memberId: 'mber_1',
      manageUrl: null,
      status: 'pending',
      clerkUserId: null,
    },
  ]);
  const { users, depsBase } = makeUsers([
    {
      id: 'user_clerk_new',
      emails: ['newbuyer@example.com'],
      isPro: false,
    },
  ]);

  const claimed = await claimPendingWhopProForClerkUser('user_clerk_new', {
    store,
    ...depsBase,
    async hasActiveStripePro() {
      return false;
    },
  });

  assert.equal(claimed, true);
  assert.equal(users.get('user_clerk_new')?.isPro, true);
  assert.equal(store.entitlements.get('mem_pro_1')?.status, 'active');
  assert.equal(store.entitlements.get('mem_pro_1')?.clerkUserId, 'user_clerk_new');
});

test('is idempotent for duplicate webhook deliveries', async () => {
  const store = createMemoryWhopStore();
  const { users, depsBase } = makeUsers([
    {
      id: 'user_clerk_1',
      emails: ['buyer@example.com'],
      isPro: false,
    },
  ]);
  const payload = JSON.stringify({
    id: 'msg_dup_1',
    type: 'membership.activated',
    data: proMembership(),
  });
  const headers = signedHeaders(payload, 'msg_dup_1');
  const deps = {
    store,
    ...depsBase,
    async hasActiveStripePro() {
      return false;
    },
  };

  const first = await handleWhopWebhookRequest({
    payload,
    headers,
    secret: SECRET,
    deps,
  });
  users.get('user_clerk_1').isPro = false;
  const second = await handleWhopWebhookRequest({
    payload,
    headers,
    secret: SECRET,
    deps,
  });

  assert.equal(first.body.action, 'granted');
  assert.equal(second.body.action, 'duplicate');
  assert.equal(users.get('user_clerk_1')?.isPro, false);
});

test('downgrades Pro when a Whop membership is canceled', async () => {
  const store = createMemoryWhopStore();
  const { users, depsBase } = makeUsers([
    {
      id: 'user_clerk_1',
      emails: ['buyer@example.com'],
      isPro: false,
    },
  ]);
  const deps = {
    store,
    ...depsBase,
    async hasActiveStripePro() {
      return false;
    },
  };

  const activate = JSON.stringify({
    type: 'membership.activated',
    data: proMembership(),
  });
  await handleWhopWebhookRequest({
    payload: activate,
    headers: signedHeaders(activate, 'msg_cancel_activate'),
    secret: SECRET,
    deps,
  });

  const cancel = JSON.stringify({
    type: 'membership.deactivated',
    data: proMembership({ status: 'canceled' }),
  });
  const result = await handleWhopWebhookRequest({
    payload: cancel,
    headers: signedHeaders(cancel, 'msg_cancel_1'),
    secret: SECRET,
    deps,
  });

  assert.equal(result.body.action, 'revoked');
  assert.equal(users.get('user_clerk_1')?.isPro, false);
  assert.equal(store.entitlements.get('mem_pro_1')?.status, 'revoked');
});

test('does not downgrade an active Stripe Pro subscriber when Whop cancels', async () => {
  const store = createMemoryWhopStore();
  const { users, depsBase } = makeUsers([
    {
      id: 'user_clerk_stripe',
      emails: ['buyer@example.com'],
      isPro: true,
      stripeCustomerId: 'cus_123',
    },
  ]);
  const deps = {
    store,
    ...depsBase,
    async hasActiveStripePro() {
      return true;
    },
  };

  const activate = JSON.stringify({
    type: 'membership.activated',
    data: proMembership(),
  });
  await handleWhopWebhookRequest({
    payload: activate,
    headers: signedHeaders(activate, 'msg_stripe_activate'),
    secret: SECRET,
    deps,
  });

  const cancel = JSON.stringify({
    type: 'membership.deactivated',
    data: proMembership({ status: 'expired' }),
  });
  const result = await handleWhopWebhookRequest({
    payload: cancel,
    headers: signedHeaders(cancel, 'msg_stripe_cancel'),
    secret: SECRET,
    deps,
  });

  assert.equal(result.body.action, 'kept_stripe');
  assert.equal(users.get('user_clerk_stripe')?.isPro, true);
});

test('ignores Starter Pack and Done-For-You purchases on the same Whop product', async () => {
  const store = createMemoryWhopStore();
  const { users, depsBase } = makeUsers([
    {
      id: 'user_clerk_1',
      emails: ['buyer@example.com'],
      isPro: false,
    },
  ]);
  const payload = JSON.stringify({
    type: 'membership.activated',
    data: proMembership({
      id: 'mem_starter_1',
      variant_id: 'plan_ajmWSpwms9OMS',
    }),
  });
  const result = await handleWhopWebhookRequest({
    payload,
    headers: signedHeaders(payload, 'msg_starter_1'),
    secret: SECRET,
    deps: {
      store,
      ...depsBase,
      async hasActiveStripePro() {
        return false;
      },
    },
  });

  assert.equal(result.body.action, 'ignored');
  assert.equal(users.get('user_clerk_1')?.isPro, false);
  assert.equal(store.entitlements.size, 0);
});
