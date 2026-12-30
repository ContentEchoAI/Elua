import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_URL, TRADES, breadcrumbJsonLd, extractFaq, jsonLdHtml, loadContent, pageMetadata, splitTradeMarkdown, tradePageBySlug } from '@/lib/content';
import Markdown from '../../_components/Markdown';
import { MarketingClerk } from '../../_components/MarketingClerk';
import { PageShell } from '../../_components/SiteChrome';
import { TryItDemo } from '../../_components/TryItDemo';

export const dynamicParams = false;

export function generateStaticParams() {
  return TRADES.map((t) => ({ trade: t.slug }));
}

function getPage(slug: string) {
  if (!TRADES.some((t) => t.slug === slug)) return null;
  return loadContent(`trades/${slug}.md`);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ trade: string }>;
}): Promise<Metadata> {
  const { trade } = await params;
  const page = getPage(trade);
  if (!page) return {};
  return pageMetadata(page.title, page.description, `/for/${trade}`);
}

export default async function TradePage({
  params,
}: {
  params: Promise<{ trade: string }>;
}) {
  const { trade } = await params;
  const page = getPage(trade);
  const tradePage = tradePageBySlug(trade);
  if (!page || !tradePage) notFound();

  const faq = extractFaq(page.body);
  const { intro, rest } = splitTradeMarkdown(page.body);
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  const jsonLd =
    faq.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          url: `${SITE_URL}/for/${trade}`,
          mainEntity: faq.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        }
      : null;
  const breadcrumbs = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Social media posts by trade', path: '/for' },
    { name: tradePage.label, path: `/for/${trade}` },
  ]);

  return (
    <PageShell narrow={false}>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdHtml(jsonLd),
          }}
        />
      ) : null}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml(breadcrumbs),
        }}
      />
      <div className="mx-auto w-full max-w-3xl">
        <Markdown source={intro} />
      </div>
      <div className="mt-8">
        <MarketingClerk enabled={clerkEnabled}>
          <TryItDemo
            defaultTradeId={tradePage.tradeId}
            clerkEnabled={clerkEnabled}
            heading={`Try it free for ${tradePage.label}`}
          />
        </MarketingClerk>
      </div>
      {rest ? (
        <div className="mx-auto mt-4 w-full max-w-3xl">
          <Markdown source={rest} />
        </div>
      ) : null}
    </PageShell>
  );
}
