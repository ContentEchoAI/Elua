import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { auth } from '@clerk/nextjs/server';
import {
  createCheckoutFromPaymentLink,
  isPaymentLinkPlan,
} from '@/lib/stripeCheckout';
import { resolveCheckoutAttribution } from '@/lib/attributionStore';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const plan = url.searchParams.get('plan') || '';
  if (!isPaymentLinkPlan(plan)) {
    return NextResponse.json({ error: 'Unknown plan.' }, { status: 400 });
  }

  const stripeSecretKey = process.env.STRIPE_SECRET_KEY?.trim();
  const { userId } = await auth().catch(() => ({ userId: null }));
  const snapshot = await resolveCheckoutAttribution({ clerkUserId: userId });

  if (!stripeSecretKey) {
    const { PAYMENT_LINK_PLANS } = await import('@/lib/stripeCheckout');
    const { appendAttributionToUrl } = await import('@/lib/attribution');
    return NextResponse.redirect(
      appendAttributionToUrl(PAYMENT_LINK_PLANS[plan].paymentLink, snapshot)
    );
  }

  const stripe = new Stripe(stripeSecretKey);
  const checkout = await createCheckoutFromPaymentLink({
    stripe,
    plan,
    snapshot,
    clerkUserId: userId,
  });
  return NextResponse.redirect(checkout.url);
}
