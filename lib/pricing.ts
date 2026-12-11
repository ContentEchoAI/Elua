/**
 * Public offers on /pricing.
 * Stripe Payment Links live only in this object.
 */
export const SALES_EMAIL = 'brandon@eluaapp.com';

export const PRO_CHECKOUT_PATH = '/workspace?upgrade=pro';

export function salesMailto(subject: string) {
  return `mailto:${SALES_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

export const PRICING = {
  pro: {
    name: 'Elua Pro',
    price: 19,
    priceLabel: '$19',
    cadence: 'month',
    checkoutPath: PRO_CHECKOUT_PATH,
  },
  doneForYou: [
    {
      price: 297,
      priceLabel: '$297',
      cadence: 'month',
      summary: 'A monthly done-for-you social plan.',
      subject: 'Done-for-you social media — $297/month',
    },
    {
      price: 497,
      priceLabel: '$497',
      cadence: 'month',
      summary: 'More posts per month.',
      subject: 'Done-for-you social media — $497/month',
    },
    {
      price: 797,
      priceLabel: '$797',
      cadence: 'month',
      summary: 'More posts per month, with priority turnaround.',
      subject: 'Done-for-you social media — $797/month',
    },
  ],
  starterPack: {
    name: 'Starter Pack',
    price: 99,
    priceLabel: '$99',
    summary: 'About 12 ready-to-post social posts, one time.',
    paymentLink: 'https://buy.stripe.com/cNi00jaR16tP00bg1R4ow02',
  },
  websiteRefresh: {
    name: 'Website refresh',
    subject: 'Free homepage mockup',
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
    paymentLink: 'https://buy.stripe.com/5kQbJ16AL3hD8wH16X4ow03',
  },
} as const;
