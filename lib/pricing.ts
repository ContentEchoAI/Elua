/**
 * Public offers on /pricing.
 * Stripe Payment Links live only in this object.
 */
export const SALES_EMAIL = 'brandon@eluaapp.com';

export const PRO_CHECKOUT_PATH = '/workspace?upgrade=pro';

export function salesMailto(subject: string) {
  return `mailto:${SALES_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

const doneForYouSharedPoints = [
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
      price: 297,
      priceLabel: '$297',
      cadence: 'month',
      summary: '8 posts a month, for Instagram or Facebook.',
      points: [...doneForYouSharedPoints],
      subject: 'Done-for-you social media — $297/month',
    },
    {
      name: 'Growth',
      price: 497,
      priceLabel: '$497',
      cadence: 'month',
      summary: '16 posts a month, for Instagram and Facebook.',
      points: [
        'DM reply scripts for price, availability, and quote questions.',
        'A starter set of those scripts, plus monthly updates.',
        'A written monthly check-in: a short summary of what we posted and what\'s next.',
        '1 seasonal or promo post a month.',
        ...doneForYouSharedPoints,
      ],
      subject: 'Done-for-you social media — $497/month',
    },
    {
      name: 'Full Service',
      price: 797,
      priceLabel: '$797',
      cadence: 'month',
      summary: '24 posts a month, for Instagram and Facebook.',
      points: [
        'Priority turnaround.',
        'DM reply scripts, plus drafted replies to new DMs for your approval.',
        'A written monthly check-in, plus a short "what worked" note.',
        '2 seasonal or promo posts a month.',
        'Wording for a review-request message.',
        ...doneForYouSharedPoints,
      ],
      subject: 'Done-for-you social media — $797/month',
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
