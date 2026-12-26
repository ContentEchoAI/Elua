import Stripe from 'stripe';
import { PRICING } from './pricing.ts';
import {
  appendAttributionToUrl,
  attributionToStripeMetadata,
  type AttributionSnapshot,
} from './attribution.ts';
import { getAppUrl } from './appUrl.ts';

export const PAYMENT_LINK_PLANS = {
  starter_pack: {
    plan: 'starter_pack',
    paymentLink: PRICING.starterPack.paymentLink,
    successPath: '/pricing?paid=starter_pack',
  },
  website_plan: {
    plan: 'website_plan',
    paymentLink: PRICING.websitePlan.paymentLink,
    successPath: '/pricing?paid=website_plan',
  },
  care_plan: {
    plan: 'care_plan',
    paymentLink: PRICING.carePlan.paymentLink,
    successPath: '/pricing?paid=care_plan',
  },
} as const;

export type PaymentLinkPlan = keyof typeof PAYMENT_LINK_PLANS;

export function isPaymentLinkPlan(value: string): value is PaymentLinkPlan {
  return value in PAYMENT_LINK_PLANS;
}

async function findPaymentLink(
  stripe: Stripe,
  paymentLinkUrl: string
): Promise<Stripe.PaymentLink | null> {
  let startingAfter: string | undefined;
  for (let page = 0; page < 10; page += 1) {
    const listed = await stripe.paymentLinks.list({
      limit: 100,
      active: true,
      starting_after: startingAfter,
    });
    const match = listed.data.find((link) => link.url === paymentLinkUrl);
    if (match) return match;
    if (!listed.has_more || listed.data.length === 0) return null;
    startingAfter = listed.data[listed.data.length - 1]?.id;
  }
  return null;
}

export async function createCheckoutFromPaymentLink(input: {
  stripe: Stripe;
  plan: PaymentLinkPlan;
  snapshot: AttributionSnapshot | null;
  clerkUserId?: string | null;
}): Promise<{ url: string; usedPaymentLinkFallback: boolean }> {
  const config = PAYMENT_LINK_PLANS[input.plan];
  const fallbackUrl = appendAttributionToUrl(config.paymentLink, input.snapshot);
  const appUrl = getAppUrl();
  const metadata = attributionToStripeMetadata(input.snapshot, {
    plan: config.plan,
    clerkUserId: input.clerkUserId || undefined,
  });

  try {
    const paymentLink = await findPaymentLink(input.stripe, config.paymentLink);
    if (!paymentLink) {
      return { url: fallbackUrl, usedPaymentLinkFallback: true };
    }

    const lineItems = await input.stripe.paymentLinks.listLineItems(
      paymentLink.id,
      { limit: 20 }
    );
    if (lineItems.data.length === 0) {
      return { url: fallbackUrl, usedPaymentLinkFallback: true };
    }

    const prices = await Promise.all(
      lineItems.data.map(async (item) => {
        const priceId =
          typeof item.price === 'string' ? item.price : item.price?.id;
        if (!priceId) return null;
        return input.stripe.prices.retrieve(priceId);
      })
    );
    const mode = prices.some((price) => price?.type === 'recurring')
      ? 'subscription'
      : 'payment';

    const checkoutLineItems = lineItems.data
      .map((item) => ({
        price: typeof item.price === 'string' ? item.price : item.price?.id,
        quantity: item.quantity || 1,
      }))
      .filter((item): item is { price: string; quantity: number } =>
        Boolean(item.price)
      );
    if (checkoutLineItems.length === 0) {
      return { url: fallbackUrl, usedPaymentLinkFallback: true };
    }

    const session = await input.stripe.checkout.sessions.create({
      mode,
      line_items: checkoutLineItems,
      success_url: `${appUrl}${config.successPath}`,
      cancel_url: `${appUrl}/pricing?canceled=true`,
      client_reference_id: input.clerkUserId || input.snapshot?.visitor_id,
      metadata,
      allow_promotion_codes: paymentLink.allow_promotion_codes || undefined,
      billing_address_collection:
        paymentLink.billing_address_collection || undefined,
      ...(mode === 'subscription'
        ? { subscription_data: { metadata } }
        : { payment_intent_data: { metadata } }),
    });

    if (!session.url) {
      return { url: fallbackUrl, usedPaymentLinkFallback: true };
    }
    return { url: session.url, usedPaymentLinkFallback: false };
  } catch (error) {
    console.error(
      'Payment-link checkout session failed, falling back to the Payment Link:',
      error instanceof Error ? error.message : 'unknown error'
    );
    return { url: fallbackUrl, usedPaymentLinkFallback: true };
  }
}
