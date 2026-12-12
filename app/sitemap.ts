import type { MetadataRoute } from 'next';
import { SITE_URL, TRADES } from '@/lib/content';

const paths = [
  '',
  '/workspace',
  '/pricing',
  '/for',
  ...TRADES.map((t) => `/for/${t.slug}`),
  '/about',
  '/contact',
  '/privacy',
  '/terms',
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((p) => ({
    url: SITE_URL + p,
    lastModified: new Date(),
    changeFrequency:
      p === '' || p === '/workspace'
        ? 'weekly'
        : p === '/privacy' || p === '/terms' || p === '/contact'
          ? 'yearly'
          : 'monthly',
    priority:
      p === ''
        ? 1
        : p === '/pricing'
          ? 0.9
          : p === '/workspace' || p === '/for'
            ? 0.8
            : p.startsWith('/for/')
              ? 0.7
              : p === '/about'
                ? 0.5
                : 0.3,
  }));
}
