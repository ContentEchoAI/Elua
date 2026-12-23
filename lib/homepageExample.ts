/**
 * Homepage example built from the landscaping demo photo already used in the
 * workspace, then passed through Elua's trade-post generator so the caption,
 * CTA, DM reply, hashtags, and channel versions match the real output format.
 *
 * This is a labeled example, not a customer result.
 */
export const HOMEPAGE_EXAMPLE = {
  photoSrc: '/demo-yard.jpg',
  photoAlt:
    'Example job photo: a landscaper trimming the lawn edge along a brick path',
  photoWidth: 1600,
  photoHeight: 2400,
  tradeLabel: 'Landscaping',
  caption:
    "Edged the lawn along the brick path and left the walk clear. Flowering bushes are still in, and the grass is cut even. DM us 'QUOTE' and tell us if it's the front, the back, or both.",
  cta: "DM us 'QUOTE' and tell us if it's the front, the back, or both.",
  dmReply:
    'Thanks for reaching out. Which part of the yard is this for, the front, the back, or both?',
  hashtags: [
    '#Landscaping',
    '#LocalLandscaper',
    '#YardTransformation',
    '#CurbAppeal',
    '#LandscapeMaintenance',
  ],
  googleBusiness:
    "Landscaping.\n\nEdged the lawn along the brick path and left the walk clear. Flowering bushes are still in, and the grass is cut even. DM us 'QUOTE' and tell us if it's the front, the back, or both.\n\nLearn more if you want this kind of work.",
  nextdoor:
    "Hey neighbors.\n\nLandscaping.\n\nEdged the lawn along the brick path and left the walk clear. Flowering bushes are still in, and the grass is cut even. DM us 'QUOTE' and tell us if it's the front, the back, or both.\n\nIf you want help with the same kind of work, send a message and I will reply.",
  tiktok:
    'Edged the lawn along the brick path and left the walk clear.\n\nOn-screen text: Edged the lawn along the brick path and\n\n#Landscaping #LocalLandscaper #YardTransformation #CurbAppeal #LandscapeMaintenance',
} as const;
