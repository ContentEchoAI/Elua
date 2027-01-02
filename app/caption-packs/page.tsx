import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ALL_TRADES_CAPTION_BUNDLE,
  CAPTION_BUNDLE_CAPTION_COUNT,
  CAPTION_PACK_BREAKDOWN,
  CAPTION_PACK_CAPTION_COUNT,
  CAPTION_PACK_PRICE_LABEL,
  CAPTION_PACKS,
  captionPackBreakdownCopy,
} from '@/lib/captionPacks';
import {
  SITE_URL,
  breadcrumbJsonLd,
  jsonLdHtml,
  pageMetadata,
} from '@/lib/content';
import { PageShell } from '../_components/SiteChrome';

const title = 'Caption Packs for Service Businesses | Elua';
const description = `Ready-to-post captions for service businesses. Each pack has ${CAPTION_PACK_CAPTION_COUNT} captions with a hook, body, CTA, and hashtags, delivered as a PDF and spreadsheet. Trade packs are $12. All 7 trades are $29.`;

export const metadata: Metadata = pageMetadata(
  title,
  description,
  '/caption-packs'
);

const buyClass =
  'mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-[#F2705B] px-5 py-4 text-center text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F1E7]';

const cardClass =
  'flex h-full flex-col rounded-2xl border border-[#F6F1E7]/10 bg-white/5 p-5 sm:p-6';

const highlightClass =
  'flex h-full flex-col rounded-2xl border-2 border-[#F2705B] bg-[#F2705B]/10 p-5 sm:p-6';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'OfferCatalog',
  name: 'Elua caption packs',
  url: `${SITE_URL}/caption-packs`,
  itemListElement: [
    ...CAPTION_PACKS.map((pack) => ({
      '@type': 'Offer',
      name: `${pack.name} Caption Pack`,
      price: pack.price.toFixed(2),
      priceCurrency: 'USD',
      description: `${pack.captionCount} ready-to-post captions. ${pack.summary} One-time purchase. Delivered as a PDF and spreadsheet.`,
      url: pack.url,
    })),
    {
      '@type': 'Offer',
      name: ALL_TRADES_CAPTION_BUNDLE.name,
      price: ALL_TRADES_CAPTION_BUNDLE.price.toFixed(2),
      priceCurrency: 'USD',
      description: `${ALL_TRADES_CAPTION_BUNDLE.captionCount} ready-to-post captions covering 7 service businesses. One-time purchase. Delivered as a PDF and spreadsheet.`,
      url: ALL_TRADES_CAPTION_BUNDLE.url,
    },
  ],
};

const breadcrumbs = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Caption packs', path: '/caption-packs' },
]);

export default function CaptionPacksPage() {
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
          Caption packs
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
          Ready-to-post captions for service businesses
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#F6F1E7]/80 sm:text-lg">
          After the job, there is rarely time to write a caption. These packs
          give you finished wording you can copy, edit, and post. Each trade
          pack is a one-time {CAPTION_PACK_PRICE_LABEL} purchase. The all
          trades bundle is {ALL_TRADES_CAPTION_BUNDLE.priceLabel}.
        </p>
      </header>

      <section className="mt-10 max-w-3xl" aria-labelledby="pack-contents">
        <h2
          id="pack-contents"
          className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          What each pack includes
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80 sm:text-base">
          Each pack has {CAPTION_PACK_CAPTION_COUNT} captions:{' '}
          {captionPackBreakdownCopy()}. Every caption has a hook, body, call to
          action, and national trade and small-business hashtags. Files are
          delivered as a PDF and a spreadsheet.
        </p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {CAPTION_PACK_BREAKDOWN.map((item) => (
            <li
              key={item.label}
              className="rounded-2xl border border-[#F6F1E7]/10 bg-white/5 px-4 py-3 text-sm text-[#F6F1E7]/85"
            >
              <span className="font-semibold text-[#F6F1E7]">{item.count}</span>{' '}
              {item.label}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-[#F6F1E7]/70">
          One-time payment. Replace the bracketed placeholders, add your own
          photo, and post.
        </p>
      </section>

      <section className="mt-12" aria-labelledby="packs-heading">
        <h2
          id="packs-heading"
          className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Choose a pack
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#F6F1E7]/75 sm:text-base">
          Buy on Whop. Checkout opens on the product page for that pack.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {CAPTION_PACKS.map((pack) => (
            <li key={pack.id}>
              <article className={cardClass} id={pack.id}>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
                  One-time · {pack.captionCount} captions
                </p>
                <h3 className="mt-2 font-serif text-2xl font-semibold">
                  {pack.name}
                </h3>
                <p className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#F6F1E7]">
                  {pack.priceLabel}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
                  {pack.summary}
                </p>
                <div className="mt-auto">
                  <a
                    href={pack.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Buy the ${pack.name} caption pack for ${pack.priceLabel}, opens in a new tab`}
                    className={buyClass}
                  >
                    Buy
                  </a>
                </div>
              </article>
            </li>
          ))}
          <li>
            <article className={highlightClass} id={ALL_TRADES_CAPTION_BUNDLE.id}>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
                One-time · {CAPTION_BUNDLE_CAPTION_COUNT} captions
              </p>
              <h3 className="mt-2 font-serif text-2xl font-semibold">
                {ALL_TRADES_CAPTION_BUNDLE.name}
              </h3>
              <p className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#F6F1E7]">
                {ALL_TRADES_CAPTION_BUNDLE.priceLabel}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/80">
                {ALL_TRADES_CAPTION_BUNDLE.summary}
              </p>
              <div className="mt-auto">
                <a
                  href={ALL_TRADES_CAPTION_BUNDLE.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Buy the ${ALL_TRADES_CAPTION_BUNDLE.name} for ${ALL_TRADES_CAPTION_BUNDLE.priceLabel}, opens in a new tab`}
                  className={buyClass}
                >
                  Buy
                </a>
              </div>
            </article>
          </li>
        </ul>
      </section>

      <section
        className="mt-14 max-w-3xl border-t border-[#F6F1E7]/10 pt-12"
        aria-labelledby="job-photos-heading"
      >
        <h2
          id="job-photos-heading"
          className="font-serif text-3xl font-semibold tracking-tight"
        >
          Turn your own job photos into finished posts
        </h2>
        <p className="mt-4 text-base leading-relaxed text-[#F6F1E7]/80">
          Caption packs give you ready-to-edit wording. Elua can also take a
          photo of the job you just finished and write the caption, call to
          action, DM reply, and hashtags for that photo. The first post is free.
        </p>
        <Link
          href="/#try-it-free"
          className="mt-6 inline-flex rounded-2xl bg-[#F2705B] px-6 py-4 text-center text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c]"
        >
          Try your first post free
        </Link>
        <p className="mt-3 text-sm leading-relaxed text-[#F6F1E7]/70">
          1 free post now, no account needed. 5 more one-time posts with a free
          account. No credit card.
        </p>
      </section>
    </PageShell>
  );
}
