/**
 * One-time caption packs sold on Whop. Public pages link to these product
 * URLs. Prices and caption counts match the live Whop listings.
 */

export const CAPTION_PACK_CAPTION_COUNT = 102;
export const CAPTION_BUNDLE_CAPTION_COUNT = 714;
export const CAPTION_PACK_PRICE = 12;
export const CAPTION_PACK_PRICE_LABEL = '$12';
export const CAPTION_BUNDLE_PRICE = 29;
export const CAPTION_BUNDLE_PRICE_LABEL = '$29';

export const CAPTION_PACK_BREAKDOWN = [
  { count: 20, label: 'before-and-after' },
  { count: 20, label: 'tips' },
  { count: 12, label: 'review requests' },
  { count: 24, label: 'seasonal' },
  { count: 12, label: 'promotions' },
  { count: 14, label: 'behind-the-scenes' },
] as const;

export type CaptionPack = {
  id: string;
  name: string;
  price: number;
  priceLabel: string;
  captionCount: number;
  summary: string;
  url: string;
  tradeSlugs: readonly string[];
};

export const CAPTION_PACKS: readonly CaptionPack[] = [
  {
    id: 'landscaping',
    name: 'Landscaping & Lawn Care',
    price: CAPTION_PACK_PRICE,
    priceLabel: CAPTION_PACK_PRICE_LABEL,
    captionCount: CAPTION_PACK_CAPTION_COUNT,
    summary: 'Captions for landscaping, lawn care, and garden work.',
    url: 'https://whop.com/elua/elua-landscaping-caption-pack/',
    tradeSlugs: ['landscaping'],
  },
  {
    id: 'cleaning',
    name: 'House & Carpet Cleaning',
    price: CAPTION_PACK_PRICE,
    priceLabel: CAPTION_PACK_PRICE_LABEL,
    captionCount: CAPTION_PACK_CAPTION_COUNT,
    summary: 'Captions for house cleaning and carpet cleaning.',
    url: 'https://whop.com/elua/elua-cleaning-caption-pack/',
    tradeSlugs: ['cleaning', 'house-cleaning', 'carpet-cleaning'],
  },
  {
    id: 'painting',
    name: 'Painting',
    price: CAPTION_PACK_PRICE,
    priceLabel: CAPTION_PACK_PRICE_LABEL,
    captionCount: CAPTION_PACK_CAPTION_COUNT,
    summary: 'Captions for interior and exterior painting.',
    url: 'https://whop.com/elua/elua-painting-caption-pack/',
    tradeSlugs: ['painting'],
  },
  {
    id: 'plumbing-hvac',
    name: 'Plumbing & HVAC',
    price: CAPTION_PACK_PRICE,
    priceLabel: CAPTION_PACK_PRICE_LABEL,
    captionCount: CAPTION_PACK_CAPTION_COUNT,
    summary: 'Captions for plumbing, heating, and air conditioning.',
    url: 'https://whop.com/elua/elua-plumbing-hvac-caption-pack/',
    tradeSlugs: ['plumbing', 'hvac'],
  },
  {
    id: 'roofing',
    name: 'Roofing',
    price: CAPTION_PACK_PRICE,
    priceLabel: CAPTION_PACK_PRICE_LABEL,
    captionCount: CAPTION_PACK_CAPTION_COUNT,
    summary: 'Captions for roofing repairs and replacements.',
    url: 'https://whop.com/elua/elua-roofing-caption-pack/',
    tradeSlugs: ['roofing'],
  },
  {
    id: 'pressure-washing',
    name: 'Pressure Washing',
    price: CAPTION_PACK_PRICE,
    priceLabel: CAPTION_PACK_PRICE_LABEL,
    captionCount: CAPTION_PACK_CAPTION_COUNT,
    summary: 'Captions for pressure washing and exterior cleaning.',
    url: 'https://whop.com/elua/elua-pressure-washing-caption-pack/',
    tradeSlugs: ['pressure-washing'],
  },
  {
    id: 'nail-beauty',
    name: 'Nail & Beauty Salon',
    price: CAPTION_PACK_PRICE,
    priceLabel: CAPTION_PACK_PRICE_LABEL,
    captionCount: CAPTION_PACK_CAPTION_COUNT,
    summary: 'Captions for nail salons, nail techs, and beauty salons.',
    url: 'https://whop.com/elua/elua-nail-beauty-caption-pack/',
    tradeSlugs: ['nails-and-salons'],
  },
];

export const ALL_TRADES_CAPTION_BUNDLE = {
  id: 'all-trades',
  name: 'All Trades Bundle',
  price: CAPTION_BUNDLE_PRICE,
  priceLabel: CAPTION_BUNDLE_PRICE_LABEL,
  captionCount: CAPTION_BUNDLE_CAPTION_COUNT,
  summary:
    'All seven trade packs in one download: landscaping and lawn care, house and carpet cleaning, painting, plumbing and HVAC, roofing, pressure washing, and nail and beauty salons.',
  url: 'https://whop.com/elua/elua-all-trades-caption-bundle/',
} as const;

export function captionPackForTradeSlug(
  slug: string
): CaptionPack | undefined {
  return CAPTION_PACKS.find((pack) => pack.tradeSlugs.includes(slug));
}

export function captionPackBreakdownCopy() {
  return CAPTION_PACK_BREAKDOWN.map(
    (item) => `${item.count} ${item.label}`
  ).join(', ');
}
