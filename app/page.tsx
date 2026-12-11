import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SITE_URL, pageMetadata } from '@/lib/content';
import { SiteFooter } from './_components/SiteChrome';

export const metadata: Metadata = pageMetadata(
  'Elua — Turn your business photos into ready-to-post content',
  'Upload a job photo. Elua writes the Instagram or Facebook caption, CTA, DM reply, and hashtags for landscapers, detailers, nail techs, and cleaning businesses. First post free. Nothing posts without your approval.',
  '/'
);

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Elua',
  url: `${SITE_URL}/`,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  description:
    'Elua turns photos of your work into ready-to-post Instagram and Facebook content for landscapers, auto detailers, nail techs, and cleaning businesses: caption, call to action, DM reply, hashtags, and posting direction. Connect your account; nothing posts without your approval. Spanish supported.',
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
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image
              src="/elua-favicon.png"
              alt="Elua"
              width={44}
              height={44}
              className="rounded-2xl"
              priority
            />
            <div>
              <p className="font-serif text-base font-semibold leading-none sm:text-lg">
                elua
              </p>
              <p className="mt-1 text-xs text-[#F6F1E7]/50">
                Photo-to-post workspace
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-4 text-xs font-semibold sm:gap-6">
            <Link
              href="/pricing"
              className="hidden text-[#F6F1E7]/70 transition hover:text-[#F6F1E7] sm:inline"
            >
              Pricing
            </Link>
            <Link
              href="/about"
              className="hidden text-[#F6F1E7]/70 transition hover:text-[#F6F1E7] sm:inline"
            >
              About
            </Link>
            <Link
              href="/workspace"
              className="rounded-full border border-[#F6F1E7]/15 bg-white/5 px-4 py-2 text-[#F6F1E7] transition hover:border-[#F6F1E7]/40"
            >
              Open Workspace
            </Link>
          </nav>
        </header>

        <section className="flex flex-1 items-center py-16 sm:py-20">
          <div className="max-w-5xl">
            <div className="mb-5 inline-flex rounded-full border border-[#F6F1E7]/15 bg-white/5 px-4 py-2 text-sm font-medium text-[#F6F1E7]/80">
              For landscapers, auto detailers, nail techs, and cleaning businesses
            </div>

            <h1 className="max-w-5xl font-serif text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Got a photo of the job? Turn it into your next Instagram or Facebook post.
            </h1>

            <Wave className="mt-6 h-3 w-40" />

            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-[#F6F1E7]/80 sm:text-xl">
              Elua writes the caption, call to action, DM reply, and hashtags. You approve it. Nothing posts without you.
            </p>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F6F1E7]/55 sm:text-base">
              If you do the work with your hands and the photos are already on your phone, Elua is for you.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/workspace"
                className="rounded-2xl bg-[#F2705B] px-6 py-4 text-center text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c]"
              >
                Make My Post — Free
              </Link>
            </div>

            <p className="mt-3 text-sm font-semibold text-[#F6F1E7]/80">
              1 free post now, no account needed — 5 more with a free account. No credit card needed.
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
          </div>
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
              ['Elua writes the post', 'Caption, CTA, DM reply, hashtags, and posting direction, in English or Spanish.'],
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
              A made-up job to show what Elua writes. Your post will come from
              your own photo and business details. We don&apos;t promise leads,
              bookings, or followers.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {[
              [
                'The job',
                'A front yard after a spring cleanup: freshly edged beds, dark mulch, trimmed hedges, a clean striped lawn. A "before" photo of the overgrown beds sits beside it.',
              ],
              [
                'Caption',
                'From overgrown to "who lives here?" in one day. 🌿 Fresh edges, new mulch, trimmed hedges, and a lawn that finally looks cared for. This one was a full spring cleanup. Swipe to see the before. 👉 Want your yard to look like this by the weekend? Spring spots are filling.',
              ],
              [
                'Call to action',
                'Comment YARD or send us a message for a free estimate.',
              ],
              [
                'DM / comment reply',
                'Hi [Name]! Thanks for asking. If you send your address or a couple of photos, I can give you a free estimate, usually within a day. Are you looking for a one-time cleanup or regular mowing?',
              ],
              [
                'Hashtags',
                '#landscaping #lawncare #yardmakeover #curbappeal #[yourtown]landscaper',
              ],
            ].map(([label, text]) => (
              <div
                key={label}
                className="rounded-xl border border-[#F6F1E7]/10 bg-white/5 px-4 py-4"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
                  {label}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#F6F1E7]/85">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-[#F6F1E7]/10 py-12 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-[#F2705B]">
                Built for service businesses
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                Better marketing without spending hours on content.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/65 sm:text-base">
                Elua is made for business owners who need consistent content,
                but do not have time to plan posts, write captions, think of CTAs,
                and figure out what to say to leads.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ['landscaping', 'Landscapers and lawn care', 'Cleanups, mulching, patios, weekly mowing'],
                ['auto-detailing', 'Auto detailers', 'Paint correction, ceramic coatings, interior resets'],
                ['nails-and-salons', 'Nail techs and salons', 'New sets, open slots, booking posts'],
                ['cleaning', 'Cleaning businesses', 'Deep cleans, move-outs, kitchens and baths'],
              ].map(([slug, title, body]) => (
                <Link
                  key={slug}
                  href={`/for/${slug}`}
                  className="rounded-xl border border-[#F6F1E7]/10 bg-white/5 px-4 py-3 transition hover:border-[#F6F1E7]/40"
                >
                  <p className="text-sm font-semibold text-[#F6F1E7]">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#F6F1E7]/60">{body}</p>
                </Link>
              ))}
            </div>
          </div>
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
              Pricing, in brief
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Start free. Upgrade when posting becomes a habit.
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ['Try it', '$0', '1 free post, no account, no card.'],
              ['Free account', '$0', '5 more posts, one time (not each month).'],
              ['Pro', '$19/month', 'Unlimited generations. Connect Instagram or Facebook; Elua still publishes only with your approval.'],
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

          <Link
            href="/pricing"
            className="mt-5 inline-flex text-sm font-semibold text-[#F2705B] underline underline-offset-2 hover:text-[#ff8a76]"
          >
            See full pricing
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
              ['Does it work for trades other than the four you named?', "Those are the ones we wrote for first. If your work is a service business and you have photos of the job, try it — the first post is free."],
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
          <Link
            href="/workspace"
            className="mt-6 inline-block rounded-2xl bg-[#F2705B] px-6 py-4 text-center text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c]"
          >
            Make My Post — Free
          </Link>
          <p className="mt-3 text-sm text-[#F6F1E7]/70">
            1 free post now, no account needed. 5 more one-time posts with a free
            account. No credit card. Nothing posts without your approval.
          </p>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
