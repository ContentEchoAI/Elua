import Stripe from 'stripe';

const ACTIVE_STRIPE_STATUSES = new Set(['active', 'trialing', 'past_due']);

function escapeSearchValue(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function customerIdOf(
  customer: string | Stripe.Customer | Stripe.DeletedCustomer | null
): string | null {
  if (!customer) return null;
  if (typeof customer === 'string') return customer;
  return customer.deleted ? null : customer.id;
}

export type StripeProLookup = {
  clerkUserId: string;
  stripeCustomerId?: string | null;
  emails?: string[];
};

/**
 * True when this Clerk user still has a live Stripe Pro subscription.
 * Used so a Whop cancel never removes Pro from an active Stripe subscriber.
 */
export async function hasActiveStripeProSubscription(
  lookup: StripeProLookup,
  env: NodeJS.ProcessEnv = process.env
): Promise<boolean> {
  const stripeSecretKey = env.STRIPE_SECRET_KEY?.trim();
  if (!stripeSecretKey) {
    throw new Error(
      'STRIPE_SECRET_KEY is missing, so Whop cannot safely check for an active Stripe Pro subscription.'
    );
  }

  const stripe = new Stripe(stripeSecretKey);

  const byMetadata = await stripe.subscriptions.search({
    query: `metadata['clerkUserId']:'${escapeSearchValue(lookup.clerkUserId)}'`,
    limit: 20,
  });
  if (byMetadata.data.some((sub) => ACTIVE_STRIPE_STATUSES.has(sub.status))) {
    return true;
  }

  const customerIds = new Set<string>();
  if (lookup.stripeCustomerId?.startsWith('cus_')) {
    customerIds.add(lookup.stripeCustomerId);
  }
  for (const sub of byMetadata.data) {
    const id = customerIdOf(sub.customer);
    if (id) customerIds.add(id);
  }

  for (const email of lookup.emails || []) {
    const customers = await stripe.customers.search({
      query: `email:'${escapeSearchValue(email)}'`,
      limit: 5,
    });
    for (const customer of customers.data) {
      if (!customer.deleted) customerIds.add(customer.id);
    }
  }

  for (const customerId of customerIds) {
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: 'all',
      limit: 20,
    });
    if (
      subscriptions.data.some((sub) => ACTIVE_STRIPE_STATUSES.has(sub.status))
    ) {
      return true;
    }
  }

  return false;
}
