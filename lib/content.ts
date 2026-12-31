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
  {
    slug: 'landscaping',
    tradeId: 'landscaping',
    label: 'Landscapers',
    group: 'Yard and outdoor',
    blurb: 'Cleanups, mulch, edging, and the yard you just finished.',
  },
  {
    slug: 'tree-service',
    tradeId: 'tree-service',
    label: 'Tree service',
    group: 'Yard and outdoor',
    blurb: 'Trims, removals, and storm cleanup, from the tree in the photo.',
  },
  {
    slug: 'pressure-washing',
    tradeId: 'pressure-washing',
    label: 'Pressure washing',
    group: 'Yard and outdoor',
    blurb: 'Driveways, siding, and the lines that washed away.',
  },
  {
    slug: 'pool-service',
    tradeId: 'pool-service',
    label: 'Pool service',
    group: 'Yard and outdoor',
    blurb: 'Weekly routes, openings, and a pool that is ready to swim.',
  },
  {
    slug: 'roofing',
    tradeId: 'roofing',
    label: 'Roofers',
    group: 'Exterior and home',
    blurb: 'Repairs, tear-offs, and a finished roof from the ground.',
  },
  {
    slug: 'painting',
    tradeId: 'painting',
    label: 'Painters',
    group: 'Exterior and home',
    blurb: 'A fresh coat, cut lines, and the color in the photo.',
  },
  {
    slug: 'fencing',
    tradeId: 'fencing',
    label: 'Fencing',
    group: 'Exterior and home',
    blurb: 'Posts, panels, and a fence that runs straight.',
  },
  {
    slug: 'window-cleaning',
    tradeId: 'window-cleaning',
    label: 'Window cleaning',
    group: 'Exterior and home',
    blurb: 'Glass, frames, and the light coming back through.',
  },
  {
    slug: 'plumbing',
    tradeId: 'plumbing',
    label: 'Plumbers',
    group: 'Trades and remodeling',
    blurb: 'Fixtures, shutoffs, and a dry finish.',
  },
  {
    slug: 'hvac',
    tradeId: 'hvac',
    label: 'HVAC',
    group: 'Trades and remodeling',
    blurb: 'Installs and service calls, without a promise about the power bill.',
  },
  {
    slug: 'electrical',
    tradeId: 'electrical',
    label: 'Electricians',
    group: 'Trades and remodeling',
    blurb: 'Fixtures, plates, and a finished install.',
  },
  {
    slug: 'remodeling',
    tradeId: 'remodeling',
    label: 'Remodeling',
    group: 'Trades and remodeling',
    blurb: 'One finished room, the layout, and the finishes you can see.',
  },
  {
    slug: 'flooring',
    tradeId: 'flooring',
    label: 'Flooring',
    group: 'Trades and remodeling',
    blurb: 'Planks, seams, and a floor that is ready to walk on.',
  },
  {
    slug: 'cleaning',
    tradeId: 'house-cleaning',
    label: 'Cleaning businesses',
    group: 'Cleaning and home care',
    blurb: 'Homes, move-outs, offices, and other cleaning work.',
  },
  {
    slug: 'house-cleaning',
    tradeId: 'house-cleaning',
    label: 'House cleaning',
    group: 'Cleaning and home care',
    blurb: 'Recurring cleans, deep cleans, and a home reset for guests.',
  },
  {
    slug: 'carpet-cleaning',
    tradeId: 'carpet-cleaning',
    label: 'Carpet cleaning',
    group: 'Cleaning and home care',
    blurb: 'The same lane, before and after, including stairs.',
  },
  {
    slug: 'junk-removal',
    tradeId: 'junk-removal',
    label: 'Junk removal',
    group: 'Cleaning and home care',
    blurb: 'The garage, the basement, or the room you can see again.',
  },
  {
    slug: 'pest-control',
    tradeId: 'pest-control',
    label: 'Pest control',
    group: 'Cleaning and home care',
    blurb: 'A careful visit. The post does not claim the pests are gone.',
  },
  {
    slug: 'auto-detailing',
    tradeId: 'auto-detailing',
    label: 'Auto detailers',
    group: 'Auto',
    blurb: 'Interiors, paint, and a car that looks reset.',
  },
  {
    slug: 'nails-and-salons',
    tradeId: 'nails-and-salons',
    label: 'Nail techs & salons',
    group: 'Beauty',
    blurb: 'A finished set, a booking note, and a reply for the DMs.',
  },
  {
    slug: 'pet-grooming',
    tradeId: 'pet-grooming',
    label: 'Pet groomers',
    group: 'Pets',
    blurb: 'The coat, the face, and the paws from the groom you just finished.',
  },
] as const;

/** Search-friendly aliases that 308 to the canonical /for/[slug] pages. */
export const TRADE_PAGE_ALIASES: Record<string, string> = {
  plumbers: 'plumbing',
  landscapers: 'landscaping',
  roofers: 'roofing',
  'auto-detailers': 'auto-detailing',
  'house-cleaners': 'house-cleaning',
  painters: 'painting',
  electricians: 'electrical',
};

export const FEATURED_TRADE_SLUGS = [
  'plumbing',
  'landscaping',
  'roofing',
  'auto-detailing',
  'hvac',
  'house-cleaning',
] as const;

export type TradePage = (typeof TRADES)[number];

export function tradePageBySlug(slug: string): TradePage | undefined {
  return TRADES.find((trade) => trade.slug === slug);
}

export function tradePageHrefForService(tradeId: string): string {
  const page = TRADES.find((trade) => trade.tradeId === tradeId || trade.slug === tradeId);
  return page ? `/for/${page.slug}` : `/workspace?trade=${encodeURIComponent(tradeId)}`;
}

export function splitTradeMarkdown(body: string): { intro: string; rest: string } {
  const match = body.match(/\n## /);
  if (!match || match.index === undefined) return { intro: body, rest: '' };
  return {
    intro: body.slice(0, match.index).trim(),
    rest: body.slice(match.index).trim(),
  };
}

export function tradeGroups(): { group: string; trades: TradePage[] }[] {
  const order: string[] = [];
  for (const trade of TRADES) {
    if (!order.includes(trade.group)) order.push(trade.group);
  }
  return order.map((group) => ({
    group,
    trades: TRADES.filter((trade) => trade.group === group),
  }));
}

export type FaqEntry = { question: string; answer: string };

/** Pulls the ## FAQ block used by trade pages into plain question/answer pairs. */
export function extractFaq(body: string): FaqEntry[] {
  const lines = body.split('\n');
  const start = lines.findIndex((line) => line.trim() === '## FAQ');
  if (start < 0) return [];

  const entries: FaqEntry[] = [];
  let i = start + 1;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (line.startsWith('## ')) break;
    const question = line.match(/^\*\*(.+)\*\*$/);
    if (!question) {
      i++;
      continue;
    }
    const answer: string[] = [];
    i++;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (!next) {
        if (answer.length) break;
        i++;
        continue;
      }
      if (next.startsWith('## ') || /^\*\*(.+)\*\*$/.test(next)) break;
      answer.push(next);
      i++;
    }
    if (answer.length) {
      entries.push({
        question: question[1].trim(),
        answer: faqPlainText(answer.join(' ')),
      });
    }
  }
  return entries;
}

function faqPlainText(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export const SITE_URL = 'https://www.eluaapp.com';

export const ELUA_SOCIAL_PROFILES = [
  'https://www.instagram.com/elua.app/',
  'https://www.facebook.com/profile.php?id=61590281704180',
  'https://x.com/eluaapp',
  'https://www.youtube.com/@eluaapp',
] as const;

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Elua',
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/icon.png`,
    sameAs: [...ELUA_SOCIAL_PROFILES],
  };
}

export function breadcrumbJsonLd(
  items: { name: string; path: string }[]
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${item.path}`,
    })),
  };
}

export function jsonLdHtml(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** Shared per-page metadata: canonical URL + Open Graph on the www host. */
export function pageMetadata(
  title: string,
  description: string,
  pathname: string,
  robots?: Metadata['robots']
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: pathname },
    ...(robots ? { robots } : {}),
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
          alt: 'Elua — social media posts for service businesses',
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
