import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ALL_TRADES_CAPTION_BUNDLE,
  CAPTION_PACK_PRICE_LABEL,
} from '@/lib/captionPacks';
import { SITE_URL, pageMetadata } from '@/lib/content';
import { PRICING, SALES_EMAIL } from '@/lib/pricing';
import { PricingOffers } from '../_components/PricingOffers';
import { PageShell } from '../_components/SiteChrome';

const title = 'Pricing | Social posts for service businesses | Elua';
const description = `Elua pricing for social posts from job photos: first post is free, Pro is ${PRICING.pro.priceLabel}/month, Starter Pack is ${PRICING.starterPack.priceLabel}, caption packs start at ${CAPTION_PACK_PRICE_LABEL}, and done-for-you starts at ${PRICING.doneForYou[0].priceLabel}/month for ${PRICING.doneForYou[0].postsPerMonth} posts.`;

export const metadata: Metadata = pageMetadata(title, description, '/pricing');

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'OfferCatalog',
  name: 'Elua pricing',
  url: `${SITE_URL}/pricing`,
  itemListElement: [
    {
      '@type': 'Offer',
      name: 'Free first post',
      price: '0',
      priceCurrency: 'USD',
      description:
        '1 free post with no account; 5 more one-time posts with a free account. No credit card needed.',
      url: `${SITE_URL}/workspace`,
    },
    {
      '@type': 'Offer',
      name: PRICING.pro.name,
      price: PRICING.pro.price.toFixed(2),
      priceCurrency: 'USD',
      description:
        'You upload job photos. Elua makes the posts. Unlimited generations. Review each post. Copy and paste, or connect Instagram or Facebook and publish after you approve. Cancel anytime in the app.',
      url: `${SITE_URL}${PRICING.pro.checkoutPath}`,
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: PRICING.pro.price.toFixed(2),
        priceCurrency: 'USD',
        billingDuration: 'P1M',
        unitCode: 'MON',
      },
    },
    {
      '@type': 'Offer',
      name: `Done-for-you social media (${PRICING.doneForYou[0].priceLabel}/month)`,
      price: PRICING.doneForYou[0].price.toFixed(2),
      priceCurrency: 'USD',
      description: `${PRICING.doneForYou[0].postsPerMonth} posts a month. We make and post them for you. You send the photos and approve.`,
      url: PRICING.doneForYou[0].checkoutUrl,
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: PRICING.doneForYou[0].price.toFixed(2),
        priceCurrency: 'USD',
        billingDuration: 'P1M',
        unitCode: 'MON',
      },
    },
    {
      '@type': 'Offer',
      name: PRICING.starterPack.name,
      price: PRICING.starterPack.price.toFixed(2),
      priceCurrency: 'USD',
      description: `${PRICING.starterPack.summary} One-time purchase.`,
      url: PRICING.starterPack.paymentLink,
    },
    {
      '@type': 'Offer',
      name: 'Caption packs',
      price: '12.00',
      priceCurrency: 'USD',
      description: `One-time caption packs for service businesses. Trade packs are ${CAPTION_PACK_PRICE_LABEL}. The all trades bundle is ${ALL_TRADES_CAPTION_BUNDLE.priceLabel}.`,
      url: `${SITE_URL}/caption-packs`,
    },
  ],
};

function checkoutNotice(paid: string | undefined, canceled: string | undefined) {
  if (canceled === 'true') {
    return 'Checkout was canceled. You can start again whenever you are ready.';
  }
  if (paid === 'starter_pack') {
    return 'Payment received for the Starter Pack. We will follow up by email.';
  }
  if (paid === 'website_plan' || paid === 'care_plan') {
    return 'Payment received. We will follow up by email.';
  }
  return null;
}

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ paid?: string; canceled?: string }>;
}) {
  const params = await searchParams;
  const notice = checkoutNotice(params.paid, params.canceled);
  const doneForYou = PRICING.doneForYou[0];

  return (
    <PageShell narrow={false}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <header className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#F2705B]">
          Pricing
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
          Elua pricing for social posts from job photos
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#F6F1E7]/80 sm:text-lg">
          Competitors who post look busier. After the job, there is rarely time
          to write a caption. Start with a free post, make them yourself for{' '}
          {PRICING.pro.priceLabel}/month, or have us make and post them from{' '}
          {doneForYou.priceLabel}/month.
        </p>
      </header>

      {notice ? (
        <p
          className="mt-6 rounded-2xl border border-[#F2705B]/40 bg-[#F2705B]/10 px-4 py-3 text-sm leading-relaxed text-[#F6F1E7]"
          role="status"
        >
          {notice}
        </p>
      ) : null}

      <section className="mt-10" aria-labelledby="offers-heading">
        <h2 id="offers-heading" className="sr-only">
          Plans
        </h2>
        <PricingOffers />
      </section>

      <section
        className="mt-10 rounded-2xl border border-[#F6F1E7]/10 bg-white/5 p-5 sm:p-6"
        aria-labelledby="caption-packs-heading"
        id="caption-packs"
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
          One-time · Low-cost
        </p>
        <h2
          id="caption-packs-heading"
          className="mt-2 font-serif text-2xl font-semibold"
        >
          Caption packs
        </h2>
        <p className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#F6F1E7]">
          From {CAPTION_PACK_PRICE_LABEL}
        </p>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#F6F1E7]/80">
          Ready-to-post captions for service businesses. Each trade pack has 102
          captions with a hook, body, call to action, and hashtags, delivered as
          a PDF and spreadsheet. Trade packs are {CAPTION_PACK_PRICE_LABEL}. The
          all trades bundle is {ALL_TRADES_CAPTION_BUNDLE.priceLabel} for 714
          captions.
        </p>
        <Link
          href="/caption-packs"
          className="mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-[#F2705B] px-5 py-4 text-center text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F1E7] sm:w-auto"
        >
          See caption packs
        </Link>
      </section>

      <section className="mt-14 max-w-3xl border-t border-[#F6F1E7]/10 pt-12">
        <h2 className="font-serif text-3xl font-semibold tracking-tight">
          Questions
        </h2>
        <dl className="mt-6 space-y-5">
          <div>
            <dt className="text-base font-semibold">
              How do I cancel a monthly plan?
            </dt>
            <dd className="mt-1 text-sm leading-relaxed text-[#F6F1E7]/75">
              Cancel anytime. For Elua Pro, use Manage subscription / Cancel in
              the app. You can also email {SALES_EMAIL}.
            </dd>
          </div>
          <div>
            <dt className="text-base font-semibold">
              Can I try the app before Elua Pro?
            </dt>
            <dd className="mt-1 text-sm leading-relaxed text-[#F6F1E7]/75">
              Yes. The first post is free with no account. A free account
              includes 5 more posts, one time. No credit card for those.{' '}
              <Link
                href="/#try-it-free"
                className="font-semibold text-[#F2705B] underline underline-offset-2 hover:text-[#ff8a76]"
              >
                Try it free
              </Link>
              .
            </dd>
          </div>
          <div>
            <dt className="text-base font-semibold">
              Why pay for Elua instead of writing the caption myself?
            </dt>
            <dd className="mt-1 text-sm leading-relaxed text-[#F6F1E7]/75">
              Elua writes trade-specific wording, a DM reply, and paste-ready
              versions for Google Business Profile, Nextdoor, and TikTok. If you
              connect Instagram or Facebook, it can publish after you approve.
            </dd>
          </div>
          <div>
            <dt className="text-base font-semibold">Who do I email?</dt>
            <dd className="mt-1 text-sm leading-relaxed text-[#F6F1E7]/75">
              <a
                href={`mailto:${SALES_EMAIL}`}
                className="font-semibold text-[#F2705B] underline underline-offset-2 hover:text-[#ff8a76]"
              >
                {SALES_EMAIL}
              </a>
            </dd>
          </div>
        </dl>
        <p className="mt-8 text-xs leading-relaxed text-[#F6F1E7]/55">
          Elua Pro and the Starter Pack are paid through Stripe. We never see
          your full card number.
        </p>
      </section>
    </PageShell>
  );
}
