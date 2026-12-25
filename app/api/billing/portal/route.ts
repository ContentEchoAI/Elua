import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { getWhopManageUrlForClerkUser } from '@/lib/whopRuntime';

export const dynamic = 'force-dynamic';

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

/**
 * Find the Stripe customer for a signed-in Clerk user.
 *
 * The app does not store the Stripe customer ID anywhere (checkout only puts
 * the Clerk user ID in the session/subscription metadata and
 * client_reference_id). So:
 *  1. If we saved stripeCustomerId on the Clerk user earlier, use it.
 *  2. Otherwise search Stripe subscriptions whose metadata.clerkUserId is this
 *     user (set by /api/create-checkout-session), preferring an active one.
 *  3. Otherwise, fall back to Stripe customers with the user's verified email,
 *     but only if exactly one matches, so we never open someone else's portal.
 */
async function findStripeCustomerId(
  stripe: Stripe,
  clerkUserId: string,
  storedCustomerId: string | undefined,
  verifiedEmails: string[]
): Promise<string | null> {
  if (storedCustomerId && storedCustomerId.startsWith('cus_')) {
    return storedCustomerId;
  }

  const subs = await stripe.subscriptions.search({
    query: `metadata['clerkUserId']:'${escapeSearchValue(clerkUserId)}'`,
    limit: 20,
  });
  const activeStatuses = new Set(['active', 'trialing', 'past_due']);
  const ordered = [...subs.data].sort((a, b) => {
    const aActive = activeStatuses.has(a.status) ? 0 : 1;
    const bActive = activeStatuses.has(b.status) ? 0 : 1;
    return aActive - bActive || b.created - a.created;
  });
  for (const sub of ordered) {
    const id = customerIdOf(sub.customer);
    if (id) return id;
  }

  for (const email of verifiedEmails) {
    const customers = await stripe.customers.search({
      query: `email:'${escapeSearchValue(email)}'`,
      limit: 5,
    });
    const live = customers.data.filter((c) => !c.deleted);
    if (live.length === 1) return live[0].id;
  }

  return null;
}

async function handle(req: Request) {
  const { userId } = await auth();
  const requestUrl = new URL(req.url);
  const workspaceUrl = new URL('/workspace', requestUrl.origin);

  if (!userId) {
    if (req.method === 'GET') {
      return NextResponse.redirect(workspaceUrl, 303);
    }
    return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  }

  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecretKey) {
    return NextResponse.json(
      { error: 'Billing is not configured. Please email brandon@eluaapp.com to manage your subscription.' },
      { status: 500 }
    );
  }

  try {
    const stripe = new Stripe(stripeSecretKey);
    const clerk = await clerkClient();
    const clerkUser = await clerk.users.getUser(userId);

    const verifiedEmails = clerkUser.emailAddresses
      .filter((e) => e.verification?.status === 'verified')
      .sort((a, b) =>
        a.id === clerkUser.primaryEmailAddressId
          ? -1
          : b.id === clerkUser.primaryEmailAddressId
            ? 1
            : 0
      )
      .map((e) => e.emailAddress);

    const customerId = await findStripeCustomerId(
      stripe,
      userId,
      clerkUser.privateMetadata?.stripeCustomerId as string | undefined,
      verifiedEmails
    );

    if (!customerId) {
      const whopManageUrl = await getWhopManageUrlForClerkUser(userId);
      if (whopManageUrl) {
        if (req.method === 'GET') {
          return NextResponse.redirect(whopManageUrl, 303);
        }
        return NextResponse.json({ url: whopManageUrl });
      }
      const message =
        "We couldn't find a subscription for your account. If you think this is a mistake, email brandon@eluaapp.com and we'll help you cancel.";
      if (req.method === 'GET') {
        const back = new URL(workspaceUrl);
        back.searchParams.set('billing', 'not_found');
        return NextResponse.redirect(back, 303);
      }
      return NextResponse.json({ error: message, code: 'no_customer' }, { status: 404 });
    }

    if (clerkUser.privateMetadata?.stripeCustomerId !== customerId) {
      // Cache it so the next visit skips the Stripe search.
      await clerk.users
        .updateUserMetadata(userId, {
          privateMetadata: { stripeCustomerId: customerId },
        })
        .catch((error) => console.error('Could not cache Stripe customer ID:', error));
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: workspaceUrl.toString(),
    });

    if (req.method === 'GET') {
      return NextResponse.redirect(session.url, 303);
    }
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Billing portal error:', error);
    const message =
      'Could not open subscription management. Please try again, or email brandon@eluaapp.com to cancel.';
    if (req.method === 'GET') {
      const back = new URL(workspaceUrl);
      back.searchParams.set('billing', 'error');
      return NextResponse.redirect(back, 303);
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  return handle(req);
}

export async function POST(req: Request) {
  return handle(req);
}
