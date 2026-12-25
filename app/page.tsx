import type { Metadata } from 'next';
import Link from 'next/link';
import { FEATURED_TRADE_SLUGS, SITE_URL, TRADES, pageMetadata, tradePageHrefForService } from '@/lib/content';
import { PRICING, doneForYouPriceCopy } from '@/lib/pricing';
import { tradesByCategory } from '@/lib/serviceTrades';
import { HomepageExample } from './_components/HomepageExample';
import { MarketingClerk } from './_components/MarketingClerk';
import { ELUA_INSTAGRAM_URL, SiteFooter, SiteHeader } from './_components/SiteChrome';
import { TryItDemo } from './_components/TryItDemo';

export const metadata: Metadata = pageMetadata(
  'Elua — Social media posts for any service business',
  'Try Elua free: upload a job photo, pick your trade, and get a ready-to-post caption before you sign up. First post is free. Pro is $19/month. Nothing posts without your approval.',
  '/'
);

const doneForYouPrices = doneForYouPriceCopy();

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Elua',
  url: `${SITE_URL}/`,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  description:
    'Elua turns photos of your work into ready-to-post Instagram and Facebook content for any service business: caption, call to action, DM reply, hashtags, posting direction, and paste-ready versions for Google Business Profile, Nextdoor, and TikTok. See monthly plans, or a website refresh for local businesses. Nothing posts without your approval. Spanish supported.',
  image: `${SITE_URL}/og-image.png`,
  inLanguage: ['en', 'es'],
  publisher: { '@type': 'Organization', name: 'Elua', url: `${SITE_URL}/` },
  offers: [
    {
      '@type': 'Offer',
      name: 'Free',
      price: '0',
      priceCurrency: 'USD',
      description:
        '1 free post with no account; 5 more one-time posts with a free account. No credit card needed.',
    },
    {
      '@type': 'Offer',
      name: 'Elua Pro',
      price: '19.00',
      priceCurrency: 'USD',
      description: 'Unlimited generations per month.',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: '19.00',
        priceCurrency: 'USD',
        billingDuration: 'P1M',
        unitCode: 'MON',
      },
    },
    {
      '@type': 'Offer',
      name: PRICING.websitePlan.name,
      price: PRICING.websitePlan.price.toFixed(2),
      priceCurrency: 'USD',
      description: [PRICING.websitePlan.lead, PRICING.websitePlan.summary, ...PRICING.websitePlan.points].join(' '),
      url: PRICING.websitePlan.paymentLink,
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: PRICING.websitePlan.price.toFixed(2),
        priceCurrency: 'USD',
        billingDuration: 'P1M',
        unitCode: 'MON',
      },
    },
    ...PRICING.doneForYou.map((tier) => ({
      '@type': 'Offer',
      name: `Done-for-you social media — ${tier.name}`,
      price: tier.price.toFixed(2),
      priceCurrency: 'USD',
      description: [tier.summary, ...tier.points].join(' '),
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: tier.price.toFixed(2),
        priceCurrency: 'USD',
        billingDuration: 'P1M',
        unitCode: 'MON',
      },
    })),
  ],
};

const CORAL = '#F2705B';

function Wave({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 12"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M0 6 Q 15 0, 30 6 T 60 6 T 90 6 T 120 6"
        stroke={CORAL}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function LandingPage() {
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  const featuredTrades = FEATURED_TRADE_SLUGS.map((slug) =>
    TRADES.find((trade) => trade.slug === slug)
  ).filter((trade): trade is (typeof TRADES)[number] => Boolean(trade));

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#092B33] text-[#F6F1E7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <div className="pointer-events-none absolute left-[-14rem] top-36 h-72 w-72 rounded-full bg-[#F2705B]/10 blur-[160px]" />
      <div className="pointer-events-none absolute right-[-20rem] top-52 h-96 w-96 rounded-full bg-[#1A6B7D]/20 blur-[160px]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <SiteHeader />

        <section className="flex flex-1 flex-col py-6 sm:py-12 lg:py-16">
          <div className="max-w-5xl">
            <div className="mb-3 inline-flex rounded-full border border-[#F6F1E7]/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#F6F1E7]/80 sm:mb-5 sm:px-4 sm:py-2 sm:text-sm">
              For every service business
            </div>

            <h1 className="max-w-5xl font-serif text-[1.85rem] font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Got a photo of the job? Turn it into your next Instagram or Facebook post.
            </h1>

            <Wave className="mt-4 h-3 w-32 sm:mt-6 sm:w-40" />

            <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#F6F1E7]/80 sm:mt-6 sm:text-xl">
              Elua writes the caption, call to action, and hashtags from the photo. First post is free. No account needed.
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:mt-8 sm:flex-row">
              <a
                href="#try-it-free"
                className="rounded-2xl bg-[#F2705B] px-6 py-4 text-center text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c]"
              >
                Try it free
              </a>
              <Link
                href="/pricing"
                className="hidden rounded-2xl border border-[#F6F1E7]/20 bg-white/5 px-6 py-4 text-center text-sm font-bold text-[#F6F1E7] transition hover:border-[#F6F1E7]/40 sm:inline-flex sm:items-center sm:justify-center"
              >
                See pricing
              </Link>
            </div>

            <p className="mt-3 text-sm font-semibold text-[#F6F1E7]/80">
              1 free post now, no account needed — 5 more with a free account. No credit card needed.{' '}
              <Link
                href="/pricing"
                className="font-semibold text-[#F2705B] underline underline-offset-2 sm:hidden"
              >
                See pricing
              </Link>
            </p>
          </div>

          <div className="mt-6 max-w-5xl sm:mt-8">
            <MarketingClerk enabled={clerkEnabled}>
              <TryItDemo clerkEnabled={clerkEnabled} />
            </MarketingClerk>
          </div>

          <div className="mt-6 max-w-5xl">
            <p className="mb-3 text-sm font-semibold text-[#F6F1E7]/80">
              Posts written for the trades that live on job photos
            </p>
            <div className="flex flex-wrap gap-2">
              {featuredTrades.map((trade) => (
                <Link
                  key={trade.slug}
                  href={`/for/${trade.slug}`}
                  className="rounded-full border border-[#F6F1E7]/15 bg-white/5 px-3 py-1.5 text-sm text-[#F6F1E7]/85 transition hover:border-[#F2705B]/70 hover:text-[#F6F1E7]"
                >
                  {trade.label}
                </Link>
              ))}
              <Link
                href="/for"
                className="rounded-full border border-[#F2705B]/40 px-3 py-1.5 text-sm font-semibold text-[#F2705B]"
              >
                All trades
              </Link>
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F6F1E7]/55 sm:text-base">
            If you do the work with your hands and the photos are already on your phone, Elua is for you.
          </p>

          <p className="mt-2 text-xs font-medium text-[#F6F1E7]/60">
            ✓ Nothing posts without your approval · 🔒 Photos only used to make your post · 💳 Payments by Stripe · ¿Hablas español? Elua responde en español
          </p>

          <a
            href="#how-it-works"
            className="mt-5 inline-flex text-sm font-semibold text-[#F6F1E7]/60 transition hover:text-[#F6F1E7]"
          >
            ↓ See what Elua creates for you
          </a>
        </section>

        <section
          id="how-it-works"
          className="border-t border-[#F6F1E7]/10 py-12 sm:py-16"
        >
          <div className="mb-8 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#F2705B]">
              What Elua creates for you
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              A complete marketing post, not just a caption.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/65 sm:text-base">
              Elua gives service businesses the pieces they need to post faster,
              sound better, and turn content into real conversations.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              'Ready-to-post caption',
              'Strong call to action',
              'Reply message for DMs or comments',
              'Relevant hashtags',
              'Posting direction',
              'Ready-to-paste versions for Google Business Profile, Nextdoor, and TikTok',
              'Saved campaign to reuse later',
            ].map((item) => (
              <div
                key={item}
                className="rounded-xl border border-[#F6F1E7]/10 bg-white/5 px-4 py-3"
              >
                <p className="text-sm font-semibold text-[#F6F1E7]">
                  {item}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-[#F6F1E7]/10 py-12 sm:py-16">
          <div className="mb-8 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#F2705B]">
              How it works
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Photo in. Post out. You stay in charge.
            </h2>
          </div>

          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Upload a photo', 'A photo of the finished job, or a before-and-after. Up to 6 photos or short clips.'],
              ['Elua writes the post', 'Caption, CTA, DM reply, hashtags, and posting direction, plus ready-to-paste versions for Google Business Profile, Nextdoor, and TikTok, in English or Spanish.'],
              ['You review it', 'Change anything you like.'],
              ['You approve it', "Nothing is posted until you do. If you've connected Instagram or Facebook, Elua can publish it to the account you chose."],
            ].map(([title, body], i) => (
              <li
                key={title}
                className="rounded-xl border border-[#F6F1E7]/10 bg-white/5 px-4 py-4"
              >
                <p className="text-sm font-bold text-[#F2705B]">Step {i + 1}</p>
                <p className="mt-1 text-base font-semibold">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#F6F1E7]/65">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t border-[#F6F1E7]/10 py-12 sm:py-16">
          <div className="mb-6 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#F2705B]">
              Example
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              What Elua writes from one job photo
            </h2>
            <p className="mt-3 rounded-xl border border-[#F2705B]/40 bg-[#F2705B]/10 px-4 py-3 text-sm leading-relaxed text-[#F6F1E7]/80">
              <strong className="font-semibold text-[#F6F1E7]">
                EXAMPLE — not a real customer result.
              </strong>{' '}
              The same caption, call to action, DM reply, hashtags, and paste-ready
              versions are written for whatever trade you pick. Your post comes
              from your own photo. We don&apos;t promise leads, bookings, or
              followers.
            </p>
          </div>

          <HomepageExample />
          <p className="mt-6 text-sm">
            <a
              href={ELUA_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="See our work on Instagram, opens in a new tab"
              className="font-semibold text-[#F2705B] underline underline-offset-2 hover:text-[#ff8a76]"
            >
              See our work on Instagram
            </a>
          </p>
        </section>

        <section className="border-t border-[#F6F1E7]/10 py-12 sm:py-16">
          <div className="mb-8 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#F2705B]">
              Why not just use ChatGPT or your phone?
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Built for the job photo, not a blank chat.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/65 sm:text-base">
              You can write a caption yourself. Elua is for the rest of the post
              a service business actually uses.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              [
                'Trade wording',
                'Pick your trade. Elua writes in that trade\'s language, with a fitting call to action and hashtags.',
              ],
              [
                'DM reply',
                'Every post includes a reply you can paste when someone comments or messages.',
              ],
              [
                'Google, Nextdoor, and TikTok versions',
                'You also get paste-ready versions for Google Business Profile, Nextdoor, and TikTok.',
              ],
              [
                'Publish after you approve',
                'Copy and paste, or sign in, connect Instagram or Facebook, and publish after you approve. Nothing posts without you.',
              ],
            ].map(([title, body]) => (
              <div
                key={title}
                className="rounded-xl border border-[#F6F1E7]/10 bg-white/5 px-4 py-4"
              >
                <p className="text-sm font-semibold text-[#F6F1E7]">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#F6F1E7]/65">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="trades" className="border-t border-[#F6F1E7]/10 py-12 sm:py-16">
          <div className="mb-8 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#F2705B]">
              Built for service businesses
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              If the work shows up in a photo, Elua can write the post.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/65 sm:text-base">
              Open a trade page, or pick your trade in the demo. Elua uses that
              trade&apos;s language, a fitting call to action, and local-friendly
              hashtags.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {tradesByCategory().map((group) => (
              <div key={group.category}>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
                  {group.category}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {group.trades.map((trade) => (
                    <Link
                      key={trade.id}
                      href={tradePageHrefForService(trade.id)}
                      className="rounded-full border border-[#F6F1E7]/15 bg-white/5 px-3 py-1.5 text-sm text-[#F6F1E7]/85 transition hover:border-[#F2705B]/70 hover:text-[#F6F1E7]"
                    >
                      {trade.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-8 text-base font-medium text-[#F6F1E7]/90 sm:text-lg">
            Any business that does work worth showing off.
          </p>
          <p className="mt-3 text-sm">
            <Link
              href="/for"
              className="font-semibold text-[#F2705B] underline underline-offset-2 hover:text-[#ff8a76]"
            >
              See posts for roofers, plumbers, cleaners, and other trades
            </Link>
          </p>
        </section>

        <section className="border-t border-[#F6F1E7]/10 py-12 sm:py-16">
          <div className="mb-8 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#F2705B]">
              Common worries
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Why owners hesitate, and what Elua does about it.
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["I don't want this posted by mistake.", 'Nothing posts without your approval.'],
              ["I don't want my job photos reused.", "Photos are only used to make your post. We never sell them or use them for ads. If you're signed in and approve a post, we store a copy so it can be published to Instagram or Facebook."],
              ["I don't want to put in a card just to try it.", '1 free post with no account. 5 more one-time posts with a free account. No credit card. Payments, when you upgrade, go through Stripe.'],
              ['I work in Spanish.', '¿Hablas español? Elua responde en español.'],
            ].map(([worry, answer]) => (
              <div
                key={worry}
                className="rounded-xl border border-[#F6F1E7]/10 bg-white/5 px-4 py-4"
              >
                <p className="text-sm font-semibold text-[#F6F1E7]">&ldquo;{worry}&rdquo;</p>
                <p className="mt-2 text-sm leading-relaxed text-[#F6F1E7]/65">{answer}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-[#F6F1E7]/10 py-12 sm:py-16">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#F2705B]">
              A short note from the founder
            </p>
            <p className="mt-3 text-base leading-relaxed text-[#F6F1E7]/80 sm:text-lg">
              I&apos;m a stay-at-home dad. I built Elua so service businesses can
              post their work without spending the evening on a caption, and so
              I could build something of my own for my family.
            </p>
            <Link
              href="/about"
              className="mt-3 inline-flex text-sm font-semibold text-[#F2705B] underline underline-offset-2 hover:text-[#ff8a76]"
            >
              Read the full story
            </Link>
          </div>
        </section>

        <section className="border-t border-[#F6F1E7]/10 py-12 sm:py-16">
          <div className="mb-8 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#F2705B]">
              Pricing
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Do it yourself, or have us do it.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/70 sm:text-base">
              Start free. Elua Pro is $19/month if you want to keep making posts
              yourself. Done-for-you social starts at {doneForYouPrices.range.split('–')[0]}/month.
              Website offers are listed separately on the pricing page.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ['Do it yourself', 'Free, then $19/month', 'Make the first post free. A free account adds 5 more posts, one time. Pro is unlimited generations.'],
              [
                'Done for you',
                `From ${doneForYouPrices.range.split('–')[0]}/month`,
                `${doneForYouPrices.posts} posts a month, with a Google Business Profile version of each. Try it once with the ${PRICING.starterPack.priceLabel} Starter Pack.`,
              ],
            ].map(([name, price, body]) => (
              <div
                key={name}
                className="rounded-xl border border-[#F6F1E7]/10 bg-white/5 px-4 py-4"
              >
                <p className="text-sm font-semibold text-[#F6F1E7]/70">{name}</p>
                <p className="mt-1 font-serif text-2xl font-semibold">{price}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#F6F1E7]/65">{body}</p>
              </div>
            ))}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#F6F1E7]/65">
            You can still make 1 post free with no account, and 5 more one-time
            posts with a free account, before Pro.
          </p>

          <Link
            href="/pricing"
            className="mt-5 inline-flex rounded-2xl bg-[#F2705B] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c]"
          >
            See pricing
          </Link>
        </section>

        <section className="border-t border-[#F6F1E7]/10 py-12 sm:py-16">
          <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            Questions
          </h2>
          <dl className="mt-6 max-w-3xl space-y-5">
            {[
              ['Do I need an account?', 'Not for the first post. Create a free account when you want 5 more, one time. No credit card.'],
              ['Will Elua post to my Instagram or Facebook for me?', 'Only if you connect your account and approve the post. Nothing posts without your approval.'],
              ['What happens to my photos?', "They're only used to make your post. They're sent to our AI provider, OpenAI, to write it, and OpenAI may keep them in abuse-monitoring logs for up to 30 days. If you're signed in and approve a post, we store a copy so it can be published to Instagram or Facebook."],
              ['Does Elua work for my trade?', 'Yes. Pick your trade in the free demo, or type it under Other if it is not on the list. Elua writes the caption, call to action, DM reply, hashtags, and paste-ready Google Business Profile, Nextdoor, and TikTok versions in that trade\'s language.'],
            ].map(([q, a]) => (
              <div key={q}>
                <dt className="text-base font-semibold">{q}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-[#F6F1E7]/70">{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="border-t border-[#F6F1E7]/10 py-12 text-center sm:py-16">
          <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            Got photos of your work? Make your first post free.
          </h2>
          <a
            href="#try-it-free"
            className="mt-6 inline-block rounded-2xl bg-[#F2705B] px-6 py-4 text-center text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c]"
          >
            Try it free
          </a>
          <p className="mt-3 text-sm text-[#F6F1E7]/70">
            1 free post now, no account needed. 5 more one-time posts with a free
            account. No credit card. Nothing posts without your approval.
          </p>
          <Link
            href="/pricing"
            className="mt-4 inline-flex text-sm font-semibold text-[#F2705B] underline underline-offset-2 hover:text-[#ff8a76]"
          >
            See pricing
          </Link>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
