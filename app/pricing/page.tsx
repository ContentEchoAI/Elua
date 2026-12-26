import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_URL, pageMetadata } from '@/lib/content';
import { PRICING, SALES_EMAIL, salesMailto } from '@/lib/pricing';
import { PageShell } from '../_components/SiteChrome';

const title = 'Pricing | Social posts for service businesses | Elua';
const description = `Make social posts yourself for free, then Elua Pro at ${PRICING.pro.priceLabel}/month. Done-for-you social starts at ${PRICING.doneForYou[0].priceLabel}/month. Try done-for-you once with the ${PRICING.starterPack.priceLabel} Starter Pack. Website offers are listed separately.`;

export const metadata: Metadata = pageMetadata(title, description, '/pricing');

const ctaClass =
  'mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-[#F2705B] px-5 py-4 text-center text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F1E7]';

function Price({
  amount,
  cadence,
}: {
  amount: string;
  cadence?: string;
}) {
  return (
    <p className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#F6F1E7]">
      {amount}
      {cadence ? (
        <span className="ml-1 text-base font-medium text-[#F6F1E7]/70">
          /{cadence}
        </span>
      ) : null}
    </p>
  );
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'OfferCatalog',
  name: 'Elua pricing',
  url: `${SITE_URL}/pricing`,
  itemListElement: [
    {
      '@type': 'Offer',
      name: 'Free',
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
        'Do it yourself. Unlimited generations. Review each post. Copy and paste, or connect Instagram or Facebook and publish after you approve. Cancel anytime in the app.',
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
      name: PRICING.starterPack.name,
      price: PRICING.starterPack.price.toFixed(2),
      priceCurrency: 'USD',
      description: `${PRICING.starterPack.summary} One-time purchase.`,
      url: PRICING.starterPack.paymentLink,
    },
    ...PRICING.doneForYou.map((tier) => ({
      '@type': 'Offer',
      name: `Done-for-you social media — ${tier.name} (${tier.priceLabel}/month)`,
      price: tier.price.toFixed(2),
      priceCurrency: 'USD',
      description: [PRICING.doneForYouRole, tier.summary, ...tier.points].join(' '),
      url: salesMailto(tier.subject),
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: tier.price.toFixed(2),
        priceCurrency: 'USD',
        billingDuration: 'P1M',
        unitCode: 'MON',
      },
    })),
    {
      '@type': 'Offer',
      name: PRICING.websitePlan.name,
      price: PRICING.websitePlan.price.toFixed(2),
      priceCurrency: 'USD',
      description: [
        PRICING.websitePlan.lead,
        PRICING.websitePlan.summary,
        ...PRICING.websitePlan.points,
      ].join(' '),
      url: PRICING.websitePlan.paymentLink,
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: PRICING.websitePlan.price.toFixed(2),
        priceCurrency: 'USD',
        billingDuration: 'P1M',
        unitCode: 'MON',
      },
    },
    {
      '@type': 'Offer',
      name: PRICING.freeWebsiteCheck.name,
      price: PRICING.freeWebsiteCheck.price.toFixed(2),
      priceCurrency: 'USD',
      description: [
        PRICING.freeWebsiteCheck.lead,
        PRICING.freeWebsiteCheck.summary,
        ...PRICING.freeWebsiteCheck.points,
      ].join(' '),
      url: salesMailto(PRICING.freeWebsiteCheck.subject),
    },
    {
      '@type': 'Offer',
      name: PRICING.carePlan.name,
      price: PRICING.carePlan.price.toFixed(2),
      priceCurrency: 'USD',
      description: PRICING.carePlan.points.join(' '),
      url: PRICING.carePlan.paymentLink,
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: PRICING.carePlan.price.toFixed(2),
        priceCurrency: 'USD',
        billingDuration: 'P1M',
        unitCode: 'MON',
      },
    },
    ...PRICING.websiteRefresh.options.map((option) => ({
      '@type': 'Offer',
      name: `Website refresh — ${option.summary}`,
      price: option.price.toFixed(2),
      priceCurrency: 'USD',
      description: `${option.priceLabel}. ${option.summary} ${PRICING.websiteRefresh.points.join(' ')}`,
      url: salesMailto(PRICING.websiteRefresh.subject),
    })),
  ],
};

export default function PricingPage() {
  const starterMonthly = PRICING.doneForYou[0];
  const otherDoneForYou = PRICING.doneForYou.slice(1);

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
          Two ways to get the posts out
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#F6F1E7]/80 sm:text-lg">
          Do it yourself with Elua, or have us write and keep the posts going.
          Start with a free post. Website offers are listed further down.
        </p>
      </header>

      <section className="mt-10 grid gap-4 lg:grid-cols-2" aria-label="Main choices">
        <article className="rounded-2xl border-2 border-[#F2705B] bg-[#F2705B]/10 p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
            Do it yourself
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold">
            Free, then Pro {PRICING.pro.priceLabel}/month
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
            Make the first post with no account. A free account adds 5 more
            posts, one time. Pro is unlimited generations. You review every
            post. Copy and paste, or connect Instagram or Facebook and publish
            after you approve.
          </p>
          <Link href="/#try-it-free" className={ctaClass}>
            Try it free
          </Link>
        </article>

        <article className="rounded-2xl border border-[#F6F1E7]/15 bg-white/5 p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
            Done for you
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold">
            From {starterMonthly.priceLabel}/month
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
            You send the photos and approve. We write the posts and keep the
            posting consistent. Try it once with the {PRICING.starterPack.priceLabel}{' '}
            Starter Pack.
          </p>
          <a href="#done-for-you" className={ctaClass}>
            See done-for-you options
          </a>
        </article>
      </section>

      <section className="mt-14" aria-labelledby="do-it-yourself" id="pro">
        <h2
          id="do-it-yourself"
          className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Do it yourself
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#F6F1E7]/70">
          Free first. Pro is billed every month until you cancel in the app.
        </p>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-[#F6F1E7]/10 bg-white/5 p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
              Free
            </p>
            <h3 className="mt-2 font-serif text-2xl font-semibold">Try Elua</h3>
            <Price amount="$0" />
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#F6F1E7]/85">
              <li>1 free post with no account.</li>
              <li>5 more one-time posts with a free account.</li>
              <li>No credit card needed.</li>
            </ul>
            <Link href="/#try-it-free" className={ctaClass}>
              Try it free
            </Link>
          </article>

          <article className="rounded-2xl border-2 border-[#F2705B] bg-[#F2705B]/10 p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
              Monthly · Do it yourself
            </p>
            <h3 className="mt-2 font-serif text-2xl font-semibold">
              {PRICING.pro.name}
            </h3>
            <Price amount={PRICING.pro.priceLabel} cadence={PRICING.pro.cadence} />
            <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
              Unlimited generations. Trade wording, a DM reply, and paste-ready
              versions for Google Business Profile, Nextdoor, and TikTok.
            </p>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#F6F1E7]/85">
              <li>You review each post. Nothing posts without your approval.</li>
              <li>
                Copy and paste, or connect Instagram or Facebook and publish
                after you approve.
              </li>
              <li>Cancel anytime in the app.</li>
            </ul>
            <Link href={PRICING.pro.checkoutPath} className={ctaClass}>
              Start Elua Pro
            </Link>
            <p className="mt-3 text-center text-xs leading-relaxed text-[#F6F1E7]/65">
              Create an account or sign in, then continue to checkout.
              $19/month. Cancel anytime in the app. If you already bought Elua
              Pro on Whop, sign in with the same email and Pro unlocks
              automatically.
            </p>
          </article>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="done-for-you-heading" id="done-for-you">
        <h2
          id="done-for-you-heading"
          className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Done for you
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#F6F1E7]/70">
          {PRICING.doneForYouLead} Start monthly at {starterMonthly.priceLabel},
          or try the work once with the Starter Pack.
        </p>

        <article
          id="starter-pack"
          className="mt-6 rounded-2xl border border-[#F6F1E7]/10 bg-white/5 p-5 sm:p-6"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
            One-time · Try done for you
          </p>
          <h3 className="mt-2 font-serif text-2xl font-semibold">
            {PRICING.starterPack.name}
          </h3>
          <Price amount={PRICING.starterPack.priceLabel} />
          <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
            {PRICING.starterPack.summary} A one-time way to try done-for-you
            before a monthly plan.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#F6F1E7]/85">
            {PRICING.starterPack.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <a
            href="/api/checkout/start?plan=starter_pack"
            className={ctaClass}
            target="_blank"
            rel="noopener noreferrer"
          >
            Buy the Starter Pack
          </a>
          <p className="mt-3 text-center text-xs leading-relaxed text-[#F6F1E7]/65">
            Opens Stripe checkout in a new tab. {PRICING.starterPack.priceLabel},
            one time.
          </p>
        </article>

        <article className="mt-4 rounded-2xl border border-[#F6F1E7]/10 bg-white/5 p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
            Monthly · We do the work
          </p>
          <h3 className="mt-2 font-serif text-2xl font-semibold">
            {starterMonthly.name}
          </h3>
          <Price amount={starterMonthly.priceLabel} cadence="month" />
          <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/90">
            {PRICING.doneForYouRole}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
            {starterMonthly.summary}
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#F6F1E7]/85">
            {starterMonthly.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <a href={salesMailto(starterMonthly.subject)} className={ctaClass}>
            Email about {starterMonthly.priceLabel}/month
          </a>
        </article>

        <details className="mt-4 rounded-2xl border border-[#F6F1E7]/10 bg-white/5 p-5 sm:p-6">
          <summary className="cursor-pointer font-serif text-2xl font-semibold">
            More done-for-you plans
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-[#F6F1E7]/70">
            Growth and Full Service add more posts and extra follow-up. Email to
            start.
          </p>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {otherDoneForYou.map((tier) => (
              <article
                key={tier.price}
                className="flex h-full flex-col rounded-2xl border border-[#F6F1E7]/10 bg-[#092B33]/40 p-5"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
                  Monthly · We do the work
                </p>
                <h4 className="mt-2 font-serif text-2xl font-semibold">
                  {tier.name}
                </h4>
                <Price amount={tier.priceLabel} cadence="month" />
                <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
                  {tier.summary}
                </p>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#F6F1E7]/85">
                  {tier.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <div className="mt-auto">
                  <a href={salesMailto(tier.subject)} className={ctaClass}>
                    Email about {tier.priceLabel}/month
                  </a>
                </div>
              </article>
            ))}
          </div>
        </details>
      </section>

      <section
        className="mt-14 border-t border-[#F6F1E7]/10 pt-12"
        aria-labelledby="websites-heading"
        id="websites"
      >
        <h2
          id="websites-heading"
          className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Websites
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#F6F1E7]/70">
          Separate from the social-post plans. An outdated or missing site sends
          customers to competitors.
        </p>

        <article
          id="website-plan"
          className="mt-6 rounded-2xl border border-[#F6F1E7]/10 bg-white/5 p-5 sm:p-8"
        >
          <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
                Monthly · We build it
              </p>
              <h3 className="mt-2 font-serif text-3xl font-semibold">
                {PRICING.websitePlan.name}
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#F6F1E7]/80 sm:text-base">
                {PRICING.websitePlan.lead} {PRICING.websitePlan.summary}
              </p>
              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#F6F1E7]/85">
                {PRICING.websitePlan.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
            <div>
              <Price
                amount={PRICING.websitePlan.priceLabel}
                cadence={PRICING.websitePlan.cadence}
              />
              <p className="mt-2 text-center text-sm text-[#F6F1E7]/80 lg:text-left">
                Nothing upfront.
              </p>
              <a
                href="/api/checkout/start?plan=website_plan"
                className={ctaClass}
                target="_blank"
                rel="noopener noreferrer"
              >
                {PRICING.websitePlan.buttonLabel}
              </a>
              <p className="mt-3 text-center text-xs leading-relaxed text-[#F6F1E7]/65">
                Opens Stripe checkout in a new tab. {PRICING.websitePlan.priceLabel}/month.
                Cancel anytime in the billing portal.
              </p>
            </div>
          </div>
        </article>

        <article className="mt-4 rounded-2xl border border-[#F6F1E7]/10 bg-white/5 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
                Monthly
              </p>
              <h3 className="mt-2 font-serif text-2xl font-semibold">
                {PRICING.carePlan.name}
              </h3>
              <Price
                amount={PRICING.carePlan.priceLabel}
                cadence={PRICING.carePlan.cadence}
              />
              <ul className="mt-4 max-w-xl space-y-2 text-sm leading-relaxed text-[#F6F1E7]/85">
                {PRICING.carePlan.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
            <div className="sm:w-64">
              <a
                href="/api/checkout/start?plan=care_plan"
                className={ctaClass}
                target="_blank"
                rel="noopener noreferrer"
              >
                Start Website Care
              </a>
              <p className="mt-3 text-center text-xs leading-relaxed text-[#F6F1E7]/65">
                Opens Stripe checkout in a new tab. {PRICING.carePlan.priceLabel}/month.
                Cancel anytime.
              </p>
            </div>
          </div>
        </article>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <article className="flex h-full flex-col rounded-2xl border border-[#F6F1E7]/10 bg-white/5 p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
              One-time
            </p>
            <h3 className="mt-2 font-serif text-2xl font-semibold">
              {PRICING.websiteRefresh.name}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
              {PRICING.websitePlan.lead} The{' '}
              <a
                href="#website-plan"
                className="font-semibold text-[#F2705B] underline underline-offset-2 hover:text-[#ff8a76]"
              >
                {PRICING.websitePlan.name}
              </a>{' '}
              is {PRICING.websitePlan.priceLabel}/month, with nothing upfront.
            </p>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#F6F1E7]/85">
              {PRICING.websiteRefresh.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <ul className="mt-4 space-y-3">
              {PRICING.websiteRefresh.options.map((option) => (
                <li
                  key={option.price}
                  className="rounded-xl border border-[#F6F1E7]/10 bg-[#092B33]/40 px-4 py-3"
                >
                  <p className="font-serif text-2xl font-semibold">
                    {option.priceLabel}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#F6F1E7]/75">
                    {option.summary}
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-auto">
              <a
                href={salesMailto(PRICING.websiteRefresh.subject)}
                className={ctaClass}
              >
                Request a free homepage mockup
              </a>
            </div>
          </article>

          <article className="flex h-full flex-col rounded-2xl border border-[#F6F1E7]/10 bg-white/5 p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
              Free
            </p>
            <h3 className="mt-2 font-serif text-2xl font-semibold">
              {PRICING.freeWebsiteCheck.name}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
              {PRICING.freeWebsiteCheck.lead} {PRICING.freeWebsiteCheck.summary}
            </p>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#F6F1E7]/85">
              {PRICING.freeWebsiteCheck.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <div className="mt-auto">
              <a
                href={salesMailto(PRICING.freeWebsiteCheck.subject)}
                className={ctaClass}
              >
                {PRICING.freeWebsiteCheck.buttonLabel}
              </a>
              <p className="mt-3 text-center text-xs leading-relaxed text-[#F6F1E7]/65">
                Email {SALES_EMAIL}. The review is free and sent by email.
              </p>
            </div>
          </article>
        </div>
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
              the app. For the Website Plan, cancel in the billing portal. The
              site stays live through the end of the paid month, then comes
              down. Your domain stays yours. You can also email {SALES_EMAIL}.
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
          Elua Pro, the Website Plan, the Starter Pack, and Website Care are paid through Stripe.
          We never see your full card number.
        </p>
      </section>
    </PageShell>
  );
}
