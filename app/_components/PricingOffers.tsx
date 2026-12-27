import Link from 'next/link';
import { PRICING } from '@/lib/pricing';

const ctaClass =
  'mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-[#F2705B] px-5 py-4 text-center text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F1E7]';

const cardClass =
  'flex h-full flex-col rounded-2xl border border-[#F6F1E7]/10 bg-white/5 p-5 sm:p-6';

const highlightClass =
  'flex h-full flex-col rounded-2xl border-2 border-[#F2705B] bg-[#F2705B]/10 p-5 sm:p-6';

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

/** Public offer grid: free first post, Pro, done-for-you, plus the Starter Pack line. */
export function PricingOffers() {
  const doneForYou = PRICING.doneForYou[0];

  return (
    <div>
      <div
        className="grid gap-4 lg:grid-cols-3"
        aria-label="Free first post, Pro, and done-for-you"
      >
        <article className={cardClass} id="free">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
            Free first post
          </p>
          <h3 className="mt-2 font-serif text-2xl font-semibold">Try it free</h3>
          <Price amount="$0" />
          <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
            Make the first post with no account and no card. See the caption
            from a job photo before you decide anything.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#F6F1E7]/85">
            <li>1 free post with no account.</li>
            <li>5 more one-time posts with a free account.</li>
            <li>No credit card needed.</li>
          </ul>
          <div className="mt-auto">
            <Link href="/#try-it-free" className={ctaClass}>
              Try it free
            </Link>
          </div>
        </article>

        <article className={cardClass} id="pro">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
            Monthly · Do it yourself
          </p>
          <h3 className="mt-2 font-serif text-2xl font-semibold">Pro</h3>
          <Price amount={PRICING.pro.priceLabel} cadence={PRICING.pro.cadence} />
          <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
            You upload job photos. Elua makes the posts.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#F6F1E7]/85">
            <li>Unlimited generations.</li>
            <li>You review each post. Nothing posts without your approval.</li>
            <li>
              Copy and paste, or connect Instagram or Facebook and publish after
              you approve.
            </li>
            <li>Cancel anytime in the app.</li>
          </ul>
          <div className="mt-auto">
            <Link href={PRICING.pro.checkoutPath} className={ctaClass}>
              Start Elua Pro
            </Link>
            <p className="mt-3 text-center text-xs leading-relaxed text-[#F6F1E7]/65">
              Create an account or sign in, then continue to checkout.{' '}
              {PRICING.pro.priceLabel}/month. Cancel anytime in the app. If you
              already bought Elua Pro on Whop, sign in with the same email and
              Pro unlocks automatically.
            </p>
          </div>
        </article>

        <article className={highlightClass} id="done-for-you">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
            Monthly · We do the work
          </p>
          <h3 className="mt-2 font-serif text-2xl font-semibold">
            Done-for-you
          </h3>
          <p className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#F6F1E7]">
            From {doneForYou.priceLabel}
            <span className="ml-1 text-base font-medium text-[#F6F1E7]/70">
              /month
            </span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
            {doneForYou.postsPerMonth} posts a month. We make and post them for
            you.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#F6F1E7]/85">
            <li>You send the photos and approve.</li>
            <li>We write the posts and keep the posting consistent.</li>
            <li>Nothing posts without your OK.</li>
            <li>Month to month. Cancel anytime.</li>
          </ul>
          <div className="mt-auto">
            <a href={doneForYou.checkoutUrl} className={ctaClass}>
              Buy done-for-you — {doneForYou.priceLabel}/month
            </a>
          </div>
        </article>
      </div>

      <div
        id="starter-pack"
        className="mt-5 rounded-2xl border border-[#F6F1E7]/10 bg-white/5 p-5 sm:p-6"
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
          One-time
        </p>
        <h3 className="mt-2 font-serif text-2xl font-semibold">
          {PRICING.starterPack.name}
        </h3>
        <p className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#F6F1E7]">
          {PRICING.starterPack.priceLabel}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
          Want to try done-for-you once? About 12 ready-to-post posts, one time.
        </p>
        <a
          href="/api/checkout/start?plan=starter_pack"
          className={ctaClass}
        >
          Buy the Starter Pack
        </a>
      </div>
    </div>
  );
}
