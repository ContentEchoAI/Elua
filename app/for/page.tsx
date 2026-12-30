import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_URL, breadcrumbJsonLd, jsonLdHtml, pageMetadata, tradeGroups } from '@/lib/content';
import { PRICING } from '@/lib/pricing';
import { PageShell } from '../_components/SiteChrome';

const title = 'Social Media Posts by Trade | Elua';
const description =
  'See how Elua turns job photos into Instagram and Facebook posts for roofers, plumbers, HVAC, cleaners, detailers, and other local service businesses. First post is free.';

export const metadata: Metadata = pageMetadata(title, description, '/for');

const faq = [
  {
    question: 'Does Elua work for my trade?',
    answer:
      'Yes. These pages show the kinds of posts Elua writes for common service trades. In the workspace, pick your trade, or type it under Other if it is not listed.',
  },
  {
    question: 'What does Elua write from a job photo?',
    answer:
      'A caption, a call to action, a DM or comment reply, hashtags, a short note on how to post it, and ready-to-paste versions for Google Business Profile, Nextdoor, and TikTok. You approve the post before anything goes out.',
  },
  {
    question: 'Is the first post free?',
    answer: `Yes. The first post is free with no account. A free account includes 5 more posts, one time. No credit card. Pro is ${PRICING.pro.priceLabel} a month if you make the posts yourself. Done-for-you starts at ${PRICING.doneForYou[0].priceLabel} a month for ${PRICING.doneForYou[0].postsPerMonth} posts. A one-time ${PRICING.starterPack.priceLabel} Starter Pack is also available.`,
  },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  url: `${SITE_URL}/for`,
  mainEntity: faq.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};

const breadcrumbs = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Social media posts by trade', path: '/for' },
]);

export default function TradesHubPage() {
  return (
    <PageShell narrow={false}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml(jsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml(breadcrumbs),
        }}
      />

      <header className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#F2705B]">
          Trades
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
          Social media posts for your trade
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#F6F1E7]/80 sm:text-lg">
          Upload a photo of the job you just finished. Elua writes the caption,
          the call to action, a reply for the DMs and comments, and the
          hashtags, plus versions you can paste on Google Business Profile,
          Nextdoor, and TikTok. You approve it. Nothing posts without you.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/65 sm:text-base">
          Each page below is written for one kind of work, with an example post
          and a short FAQ. The example is made up so you can see the style.
          Your post comes from your own photo.
        </p>
      </header>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/#try-it-free"
          className="rounded-2xl bg-[#F2705B] px-6 py-4 text-center text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c]"
        >
          Try it free
        </Link>
        <Link
          href="/pricing"
          className="rounded-2xl border border-[#F6F1E7]/20 bg-white/5 px-6 py-4 text-center text-sm font-bold text-[#F6F1E7] transition hover:border-[#F6F1E7]/40"
        >
          See pricing
        </Link>
      </div>
      <p className="mt-3 text-sm text-[#F6F1E7]/70">
        1 free post now, no account needed. 5 more one-time posts with a free
        account. No credit card. Pro is {PRICING.pro.priceLabel} a month.
        Done-for-you starts at {PRICING.doneForYou[0].priceLabel} a month for{' '}
        {PRICING.doneForYou[0].postsPerMonth} posts. A one-time{' '}
        {PRICING.starterPack.priceLabel} Starter Pack is also available.
      </p>

      <div className="mt-12 space-y-10">
        {tradeGroups().map((group) => {
          const headingId = group.group
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-');
          return (
            <section key={group.group} aria-labelledby={headingId}>
              <h2
                id={headingId}
                className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                {group.group}
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {group.trades.map((trade) => (
                  <li key={trade.slug}>
                    <Link
                      href={`/for/${trade.slug}`}
                      className="block rounded-2xl border border-[#F6F1E7]/10 bg-white/5 px-4 py-4 transition hover:border-[#F2705B]/70"
                    >
                      <span className="font-semibold text-[#F6F1E7]">
                        {trade.label}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-[#F6F1E7]/70">
                        {trade.blurb}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <section className="mt-14 max-w-3xl" aria-labelledby="trade-faq">
        <h2
          id="trade-faq"
          className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Questions
        </h2>
        <dl className="mt-6 space-y-5">
          {faq.map((item) => (
            <div key={item.question}>
              <dt className="text-base font-semibold">{item.question}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-[#F6F1E7]/70">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </PageShell>
  );
}
