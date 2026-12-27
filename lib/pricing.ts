/**
 * Offer catalog. Public pages show the free first post, Pro, done-for-you
 * Starter ($179 / 12 posts), and the one-time Starter Pack. Other plans stay
 * here so existing checkout links, payment links, and emails keep working.
 * Stripe Payment Links live only in this object.
 */
export const SALES_EMAIL = 'brandon@eluaapp.com';

export const PRO_CHECKOUT_PATH = '/workspace?upgrade=pro';

export function salesMailto(subject: string) {
  return `mailto:${SALES_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

const doneForYouSharedPoints = [
  'A copy-ready Google Business Profile version of each post.',
  'About 10 to 15 photos a month is plenty.',
  'We write a caption in your voice, a call to action, and hashtags.',
  'We keep the posting consistent.',
  'Nothing posts without your OK.',
  'We post after you approve, or hand them over ready to post.',
  'Month to month. No contract. Cancel anytime.',
  'No ad management or ad spend.',
  "We don't promise follower counts.",
  'Start with 3 free sample posts from your own photos.',
] as const;

const STARTER_PRICE = 179;
const GROWTH_PRICE = 297;
const FULL_SERVICE_PRICE = 497;
const STARTER_POSTS = 12;
const GROWTH_POSTS = 20;
const FULL_SERVICE_POSTS = 30;

export const PRICING = {
  pro: {
    name: 'Elua Pro',
    price: 19,
    priceLabel: '$19',
    cadence: 'month',
    checkoutPath: PRO_CHECKOUT_PATH,
  },
  doneForYouLead: 'Month to month, with no contract. Email to start.',
  doneForYouRole:
    'We do the work. Your part is just sending the photos and approving.',
  doneForYou: [
    {
      name: 'Starter',
      price: STARTER_PRICE,
      priceLabel: `$${STARTER_PRICE}`,
      postsPerMonth: STARTER_POSTS,
      cadence: 'month',
      summary: `${STARTER_POSTS} posts a month, for Instagram or Facebook. Each post includes a caption in your voice, a call to action, and hashtags, plus a copy-ready Google Business Profile version you can paste yourself.`,
      points: [...doneForYouSharedPoints],
      subject: `Done-for-you social media — $${STARTER_PRICE}/month`,
      checkoutUrl: 'https://whop.com/checkout/plan_NYk7DhBXt90xm',
    },
    {
      name: 'Growth',
      price: GROWTH_PRICE,
      priceLabel: `$${GROWTH_PRICE}`,
      postsPerMonth: GROWTH_POSTS,
      cadence: 'month',
      summary: `${GROWTH_POSTS} posts a month, for Instagram and Facebook. Each post includes a copy-ready Google Business Profile version, plus DM reply scripts, 1 seasonal or promo post, and a written monthly check-in.`,
      points: [
        'DM reply scripts for price, availability, and quote questions.',
        'A starter set of those scripts, plus monthly updates.',
        'A written monthly check-in: a short summary of what we posted and what\'s next.',
        '1 seasonal or promo post a month.',
        ...doneForYouSharedPoints,
      ],
      subject: `Done-for-you social media — $${GROWTH_PRICE}/month`,
    },
    {
      name: 'Full Service',
      price: FULL_SERVICE_PRICE,
      priceLabel: `$${FULL_SERVICE_PRICE}`,
      postsPerMonth: FULL_SERVICE_POSTS,
      cadence: 'month',
      summary: `${FULL_SERVICE_POSTS} posts a month, for Instagram and Facebook. Each post includes a copy-ready Google Business Profile version. Everything in Growth, plus drafted DM replies for your approval, 2 seasonal or promo posts, a written monthly check-in with a short "what worked" note, and review-request wording.`,
      points: [
        'Priority turnaround.',
        'Everything in Growth, including DM reply scripts and monthly script updates.',
        'Drafted replies to new DMs, for your approval.',
        'A written monthly check-in, plus a short "what worked" note.',
        '2 seasonal or promo posts a month.',
        'Wording for a review-request message.',
        ...doneForYouSharedPoints,
      ],
      subject: `Done-for-you social media — $${FULL_SERVICE_PRICE}/month`,
    },
  ],
  starterPack: {
    name: 'Starter Pack',
    price: 99,
    priceLabel: '$99',
    summary: 'About 12 ready-to-post social posts, one time.',
    points: ['One-time purchase.'],
    paymentLink: 'https://buy.stripe.com/cNi00jaR16tP00bg1R4ow02',
  },
  websiteRefresh: {
    name: 'Website refresh',
    subject: 'Free homepage mockup',
    points: ['Free homepage mockup first.', 'You keep your domain.'],
    options: [
      { price: 500, priceLabel: 'From $500', summary: 'One page.' },
      { price: 900, priceLabel: '$900', summary: 'Up to 5 pages.' },
      {
        price: 1500,
        priceLabel: '$1,500',
        summary: 'Up to 5 pages, plus a quote form and basic SEO setup.',
      },
    ],
  },
  websitePlan: {
    name: 'Elua Website Plan',
    price: 99,
    priceLabel: '$99',
    cadence: 'month',
    buttonLabel: 'Start for $99/mo',
    paymentLink: 'https://buy.stripe.com/9B614n2kv19v8wHeXN4ow04',
    lead: 'An outdated or missing site sends customers to competitors.',
    summary:
      'We refresh or build your site: up to 5 pages, mobile-friendly, with basic local SEO, your contact info, and a quote or contact form. Nothing upfront. We host it, and small text and photo edits each month are by email.',
    points: [
      'Up to 5 pages, mobile-friendly, with basic local SEO.',
      'Contact info and a quote or contact form.',
      'We host the site.',
      'Small text and photo edits each month, by email request.',
      'Your domain stays yours.',
      'Month to month. Cancel anytime in the billing portal.',
      'If you cancel, the site stays live through the end of the paid month, then comes down.',
      'To keep the site, buy it at the one-time refresh price: $500 for one page, or $900 for up to 5 pages.',
      'Everything happens by email, with no calls.',
    ],
  },
  freeWebsiteCheck: {
    name: 'Free Website Check',
    price: 0,
    priceLabel: 'Free',
    subject: 'Free website check',
    buttonLabel: 'Request a free website check',
    lead: 'An outdated or missing site sends customers to competitors.',
    summary:
      'We email a written review of your current site: speed, how it looks on a phone, missing info, local SEO basics, and the top fixes.',
    points: [
      'Speed.',
      'How the site looks on a phone.',
      'Missing info.',
      'Local SEO basics.',
      'The top fixes.',
      'Sent by email.',
    ],
  },
  carePlan: {
    name: 'Website Care Plan',
    price: 49,
    priceLabel: '$49',
    cadence: 'month',
    summary:
      'Hosting, small text and photo edits, and keeping your site up to date.',
    points: [
      'Hosting.',
      'Small text and photo edits.',
      'Keeping your site up to date.',
      'Cancel anytime.',
    ],
    paymentLink: 'https://buy.stripe.com/5kQbJ16AL3hD8wH16X4ow03',
  },
} as const;

function joinWithOr(parts: readonly string[]) {
  if (parts.length <= 1) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')}, or ${parts[parts.length - 1]}`;
}

/** Homepage and metadata phrasing derived from the done-for-you tiers. */
export function doneForYouPriceCopy() {
  const labels = PRICING.doneForYou.map((tier) => tier.priceLabel);
  const counts = PRICING.doneForYou.map((tier) => String(tier.postsPerMonth));
  const first = labels[0] ?? '';
  const last = labels[labels.length - 1] ?? '';
  return {
    list: joinWithOr(labels),
    range: `${first}–${last}/month`,
    posts: joinWithOr(counts),
  };
}
