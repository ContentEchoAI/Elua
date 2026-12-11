import type { Metadata } from 'next';
import fs from 'node:fs';
import path from 'node:path';

export type PageContent = {
  title: string;
  description: string;
  body: string;
};

/**
 * Loads a markdown file from /content and splits off the simple
 * `title:` / `description:` front matter. Runs at build time only.
 */
export function loadContent(relativePath: string): PageContent {
  const file = path.join(process.cwd(), 'content', relativePath);
  const raw = fs.readFileSync(file, 'utf8');
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    return { title: '', description: '', body: raw };
  }
  const meta: Record<string, string> = {};
  for (const line of match[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return {
    title: meta.title ?? '',
    description: meta.description ?? '',
    body: match[2].trim(),
  };
}

export const TRADES = [
  { slug: 'landscaping', label: 'Landscapers' },
  { slug: 'auto-detailing', label: 'Auto detailers' },
  { slug: 'nails-and-salons', label: 'Nail techs & salons' },
  { slug: 'cleaning', label: 'Cleaning businesses' },
] as const;

export const SITE_URL = 'https://www.eluaapp.com';

/** Shared per-page metadata: canonical URL + Open Graph on the www host. */
export function pageMetadata(
  title: string,
  description: string,
  pathname: string
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: pathname },
    openGraph: {
      title,
      description,
      url: pathname,
      siteName: 'Elua',
      type: 'website',
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
          alt: 'Elua — photo-to-post workspace for service businesses',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og-image.png'],
    },
  };
}
