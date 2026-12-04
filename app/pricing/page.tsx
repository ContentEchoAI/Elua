import type { Metadata } from 'next';
import { loadContent, pageMetadata } from '@/lib/content';
import Markdown from '../_components/Markdown';
import { PageShell } from '../_components/SiteChrome';

const page = loadContent('pricing.md');

export const metadata: Metadata = pageMetadata(page.title, page.description, '/pricing');

export default function Page() {
  return (
    <PageShell>
      <Markdown source={page.body} />
    </PageShell>
  );
}
