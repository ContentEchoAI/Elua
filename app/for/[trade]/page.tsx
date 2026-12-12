import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_URL, TRADES, extractFaq, loadContent, pageMetadata } from '@/lib/content';
import Markdown from '../../_components/Markdown';
import { PageShell } from '../../_components/SiteChrome';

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
  if (!page) notFound();

  const faq = extractFaq(page.body);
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

  return (
    <PageShell>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
      ) : null}
      <Markdown source={page.body} />
    </PageShell>
  );
}
