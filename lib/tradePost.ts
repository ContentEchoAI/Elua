import {
  matchServiceTrade,
  SERVICE_TRADES,
  type CtaStyle,
  type ServiceTrade,
} from './serviceTrades.ts';

export type TradePostInput = {
  tradeId?: string;
  tradeOther?: string;
  businessType?: string;
  job: string;
};

export type TradePostDraft = {
  caption?: string;
  cta?: string;
  dmReply?: string;
  hashtags?: string[];
};

export type TradePost = {
  tradeId: string;
  tradeLabel: string;
  caption: string;
  cta: string;
  dmReply: string;
  hashtags: string[];
};

export type ResolvedTrade = ServiceTrade & {
  ctaSentence: string;
};

type ForeignRule = {
  pattern: RegExp;
  needles: string[];
  allow: string[];
};

const FOREIGN_RULES: ForeignRule[] = [
  { pattern: /\blawns?\b|\bmulch\b|\bmowing\b|\bhedges?\b|\blandscap(?:e|ing|er)s?\b/i, needles: ['lawn', 'mulch', 'mowing', 'hedge', 'landscap'], allow: ['landscaping', 'lawn-care', 'tree-service'] },
  { pattern: /\btree service\b|\barborist\b|\bstump\b/i, needles: ['treeservice', 'arborist'], allow: ['tree-service'] },
  { pattern: /\bpressure wash(?:ing)?\b|\bpower wash(?:ing)?\b/i, needles: ['pressurewash', 'powerwash'], allow: ['pressure-washing'] },
  { pattern: /\bwindow clean(?:ing|er)\b/i, needles: ['windowcleaning', 'windowcleaner'], allow: ['window-cleaning'] },
  { pattern: /\broofing\b|\bshingles\b|\broofer\b/i, needles: ['roofing', 'shingles', 'roofer'], allow: ['roofing'] },
  { pattern: /\bgutters?\b/i, needles: ['gutter', 'gutters'], allow: ['gutters'] },
  { pattern: /\bpainting\b|\bpainters?\b|\bfresh coat\b/i, needles: ['painting', 'painter', 'freshcoat'], allow: ['painting'] },
  { pattern: /\bfenc(?:e|ing)\b/i, needles: ['fence', 'fencing'], allow: ['fencing'] },
  { pattern: /\bdecks?\b/i, needles: ['deck', 'decks'], allow: ['decks'] },
  { pattern: /\bpavers?\b|\bhardscap(?:e|ing)\b/i, needles: ['paver', 'pavers', 'hardscape', 'hardscaping'], allow: ['pavers-hardscaping'] },
  { pattern: /\bholiday lights\b|\bchristmas lights\b/i, needles: ['holidaylights', 'christmaslights'], allow: ['holiday-lights'] },
  { pattern: /\bhvac\b|\bfurnace\b|\bcondenser\b/i, needles: ['hvac', 'furnace', 'condenser'], allow: ['hvac'] },
  { pattern: /\bplumbing\b|\bplumbers?\b|\bfaucets?\b|\bshutoffs?\b/i, needles: ['plumbing', 'plumber', 'faucet', 'shutoff'], allow: ['plumbing'] },
  { pattern: /\belectrical\b|\belectricians?\b/i, needles: ['electrical', 'electrician'], allow: ['electrical'] },
  { pattern: /\bhandymans?\b/i, needles: ['handyman'], allow: ['handyman'] },
  { pattern: /\bremodels?\b|\bremodeling\b|\brenovation\b/i, needles: ['remodel', 'remodeling', 'renovation'], allow: ['remodeling'] },
  { pattern: /\bflooring\b|\bhardwood\b/i, needles: ['flooring', 'hardwood'], allow: ['flooring'] },
  { pattern: /\bcabinets?\b|\bcountertops?\b/i, needles: ['cabinet', 'cabinets', 'countertop', 'countertops'], allow: ['cabinets-countertops'] },
  { pattern: /\btile work\b|\bbacksplash\b|\bgrout\b/i, needles: ['tilework', 'backsplash', 'grout'], allow: ['tile'] },
  { pattern: /\bepoxy\b/i, needles: ['epoxy'], allow: ['epoxy-garage-floors'] },
  { pattern: /\bhouse cleaning\b|\bhome cleaning\b/i, needles: ['housecleaning', 'homecleaning'], allow: ['house-cleaning'] },
  { pattern: /\bcarpet cleaning\b/i, needles: ['carpetcleaning'], allow: ['carpet-cleaning'] },
  { pattern: /\bjunk removal\b/i, needles: ['junkremoval'], allow: ['junk-removal'] },
  { pattern: /\bmovers?\b|\bmoving company\b|\bmoving day\b/i, needles: ['movers', 'movingcompany', 'movingday'], allow: ['moving'] },
  { pattern: /\bhome organizing\b|\borganizer\b/i, needles: ['homeorganizing', 'organizer'], allow: ['home-organizing'] },
  { pattern: /\bpool service\b|\bpool cleaning\b/i, needles: ['poolservice', 'poolcleaning'], allow: ['pool-service'] },
  { pattern: /\bpest control\b|\bexterminator\b/i, needles: ['pestcontrol', 'exterminator'], allow: ['pest-control'] },
  { pattern: /\bsolar panels?\b/i, needles: ['solarpanel', 'solarpanels'], allow: ['solar'] },
  { pattern: /\bgarage doors?\b/i, needles: ['garagedoor', 'garagedoors'], allow: ['garage-doors'] },
  { pattern: /\bdetailing\b|\bpaint correction\b/i, needles: ['detailing', 'paintcorrection', 'autodetailing', 'cardetailing'], allow: ['auto-detailing'] },
  { pattern: /\bceramic coating\b/i, needles: ['ceramiccoating'], allow: ['ceramic-coating'] },
  { pattern: /\bwindow tint\b|\btinted glass\b/i, needles: ['windowtint', 'tintedglass'], allow: ['window-tint'] },
  { pattern: /\bvehicle wrap\b|\bvinyl wrap\b|\bcar wrap\b/i, needles: ['vehiclewrap', 'vinylwrap', 'carwrap'], allow: ['wraps'] },
  { pattern: /\bmobile mechanics?\b|\bbrake job\b/i, needles: ['mobilemechanic', 'brakejob'], allow: ['mobile-mechanics'] },
  { pattern: /\bbarbers?\b|\bskin fade\b|\blineups?\b|\bbeards?\b/i, needles: ['barber', 'skinfade', 'lineup', 'beard'], allow: ['barbers'] },
  { pattern: /\bhair stylists?\b|\bbalayage\b|\bhighlights\b/i, needles: ['hairstylist', 'balayage', 'highlights'], allow: ['hair-stylists'] },
  { pattern: /\bnails?\b|\bmanicures?\b|\bgel nails?\b/i, needles: ['nail', 'nails', 'manicure', 'gelnails', 'nailsalon'], allow: ['nails-and-salons'] },
  { pattern: /\blashes?\b|\bbrow lamination\b|\bbrows?\b/i, needles: ['lash', 'lashes', 'browlamination', 'brow'], allow: ['lash-and-brow'] },
  { pattern: /\btattoos?\b/i, needles: ['tattoo', 'tattoos'], allow: ['tattoo'] },
  { pattern: /\bmed spas?\b|\bmedspa\b/i, needles: ['medspa', 'medicalspa'], allow: ['med-spas'] },
  { pattern: /\bpet grooming\b|\bdog groom(?:ing|er)?\b|\bgroomers?\b/i, needles: ['petgrooming', 'doggrooming', 'groomer'], allow: ['pet-grooming'] },
  { pattern: /\bdog training\b|\bobedience\b/i, needles: ['dogtraining', 'obedience'], allow: ['dog-training'] },
  { pattern: /\bflorists?\b|\bbouquets?\b/i, needles: ['florist', 'bouquet'], allow: ['florists'] },
  { pattern: /\bevent decor\b|\bcenterpieces?\b/i, needles: ['eventdecor', 'centerpiece'], allow: ['event-decor'] },
  { pattern: /\bbakers?\b|\bbakery\b|\bcakes?\b/i, needles: ['baker', 'bakery', 'cake', 'customcake'], allow: ['bakers'] },
];

const PLACEHOLDER =
  /\[[^\]]{0,40}\]|\b(?:lorem ipsum|placeholder|yourtown|todo|insert name)\b/i;
const PRICE = /\$\s?\d|\b\d+\s*(?:dollars|usd)\b/i;
const GUARANTEE = /\b(?:guaranteed|guarantee|we promise|100\s*%)\b/i;
const REVIEW =
  /\b(?:5[- ]stars?|five stars|testimonial|customers? love|clients? love|customers? say|clients? say|rated)\b/i;

export function ctaSentenceFor(style: CtaStyle, keyword: string): string {
  if (style === 'book') {
    return `DM ${keyword} and tell me what you want to book.`;
  }
  if (style === 'quote') {
    return `DM ${keyword} and tell me the job details.`;
  }
  if (style === 'call') {
    return `Call or DM ${keyword} and tell me what you need help with.`;
  }
  return `DM ${keyword} and tell me what you need.`;
}

export function resolveServiceTrade(input: {
  tradeId?: string;
  tradeOther?: string;
  businessType?: string;
}): ResolvedTrade | null {
  const tradeId = (input.tradeId || '').trim();
  const tradeOther = (input.tradeOther || '').trim();
  const businessType = (input.businessType || '').trim();

  if (tradeId === 'other') {
    const label = tradeOther || businessType;
    if (!label) return null;
    return customTrade(label);
  }

  if (tradeId) {
    const catalog =
      SERVICE_TRADES.find((trade) => trade.id === tradeId) ||
      matchServiceTrade(tradeId);
    if (catalog) return withSentence(catalog);
  }

  const fromType = matchServiceTrade(businessType);
  if (fromType) return withSentence(fromType);

  const customLabel = tradeOther || businessType;
  if (customLabel) return customTrade(customLabel);

  return null;
}

export function resolveServiceTradeFromProfile(value: unknown): ResolvedTrade | null {
  if (!value || typeof value !== 'object') return null;
  const profile = value as {
    tradeId?: unknown;
    tradeOther?: unknown;
    businessType?: unknown;
  };
  return resolveServiceTrade({
    tradeId: typeof profile.tradeId === 'string' ? profile.tradeId : '',
    tradeOther: typeof profile.tradeOther === 'string' ? profile.tradeOther : '',
    businessType: typeof profile.businessType === 'string' ? profile.businessType : '',
  });
}

export function buildTradePrompt(trade: ResolvedTrade | null): string {
  if (!trade) return '';

  const avoid =
    trade.id === 'barbers'
      ? 'Do not use lawn, mulch, mowing, nail, lash, detailing, or house-cleaning words.'
      : 'Stay in this trade. Do not name a different service, and do not copy sample captions written for another trade.';

  return `
SELECTED SERVICE TRADE (overrides examples about other trades):
Trade: ${trade.label}
Category: ${trade.category}
How to write: ${trade.voice}
${avoid}
The caption must mention ${trade.label} in that trade's own words, stay short enough for Instagram (a few lines, under 700 characters), and include this call to action: "${trade.ctaSentence}"
production_plan.cta must be the single keyword ${trade.ctaKeyword}.
DM reply to use if you are unsure: ${trade.dmReply}
Hashtags: use 8 to 12 of these only. Each starts with #, has no spaces, and none are repeated:
${trade.hashtags.join(' ')}
Never invent a price, a dollar amount, a guarantee, a review, a star rating, a customer quote, or placeholder text such as [Name], [PRICE], [LINK], or [yourtown].
If this trade is not landscaping, auto detailing, nails, or house cleaning, ignore sample captions in this prompt about those trades.
`.trim();
}

export function generateTradePost(
  input: TradePostInput & { draft?: TradePostDraft }
): TradePost | null {
  const trade = resolveServiceTrade(input);
  if (!trade) return null;

  const composed = composeTradePost(trade, input.job);
  const draft = input.draft;
  if (!draft) return composed;

  const candidate: TradePost = {
    tradeId: composed.tradeId,
    tradeLabel: composed.tradeLabel,
    caption: (draft.caption || '').trim() || composed.caption,
    cta: normalizeCta(draft.cta, trade.ctaKeyword),
    dmReply: (draft.dmReply || '').trim() || composed.dmReply,
    hashtags: composed.hashtags,
  };

  if (auditTradePost(candidate, input.job).length > 0) {
    return composed;
  }

  return candidate;
}

export function auditTradePost(post: TradePost, job: string): string[] {
  const issues: string[] = [];
  const caption = post.caption || '';
  const dm = post.dmReply || '';
  const joined = `${caption}\n${dm}\n${post.hashtags.join(' ')}`;
  const trade = resolveServiceTrade({
    tradeId: post.tradeId,
    tradeOther: post.tradeId === 'other' ? post.tradeLabel : '',
    businessType: post.tradeLabel,
  });

  if (!caption.trim()) issues.push('missing caption');
  if (caption.length < 60 || caption.length > 900) {
    issues.push(`caption length ${caption.length} is outside 60-900`);
  }
  if (!/\b(dm|call|book|quote|comment|message)\b/i.test(caption)) {
    issues.push('caption missing a call to action');
  }
  if (trade && !ctaFits(caption, trade.ctaStyle)) {
    issues.push(`caption CTA does not fit ${trade.ctaStyle}`);
  }
  if (trade && !mentionsTrade(caption, trade)) {
    issues.push(`caption does not mention ${trade.label}`);
  }
  if (!dm.trim()) issues.push('missing DM reply');
  if (PLACEHOLDER.test(joined)) issues.push('placeholder text');
  if (PRICE.test(joined)) issues.push('made-up price');
  if (GUARANTEE.test(joined)) issues.push('guarantee');
  if (REVIEW.test(joined)) issues.push('made-up review');

  const foreign = foreignTerms(joined, job, post.tradeId);
  if (foreign.length) {
    issues.push(`wrong-trade words: ${foreign.join(', ')}`);
  }

  const tags = post.hashtags || [];
  if (tags.length < 5 || tags.length > 15) {
    issues.push(`hashtag count ${tags.length} is outside 5-15`);
  }
  const seen = new Set<string>();
  for (const tag of tags) {
    if (!/^#[A-Za-z0-9]+$/.test(tag)) {
      issues.push(`invalid hashtag ${tag}`);
      continue;
    }
    const key = tag.toLowerCase();
    if (seen.has(key)) issues.push(`duplicate hashtag ${tag}`);
    seen.add(key);
  }

  if (trade) {
    const allowed = new Set(trade.hashtags.map((tag) => tag.toLowerCase()));
    for (const tag of tags) {
      if (!allowed.has(tag.toLowerCase())) {
        issues.push(`hashtag ${tag} is not for ${trade.label}`);
      }
    }
  }

  if (!post.cta || /\s/.test(post.cta) || post.cta.length > 16) {
    issues.push('CTA keyword should be one word');
  }

  return issues;
}

export function applyTradeToGeneratedPost<T extends {
  production_plan?: {
    caption?: string;
    cta?: string;
    dm_reply?: string;
    hashtags?: string[];
  };
  best_output?: { content?: string };
  monetization?: { cta_strategy?: string };
}>(parsed: T, profile: unknown, job: string): T {
  const trade = resolveServiceTradeFromProfile(profile);
  if (!trade) return parsed;

  const plan = parsed.production_plan || {};
  const oldCaption = typeof plan.caption === 'string' ? plan.caption : '';
  const post = generateTradePost({
    tradeId: trade.id,
    tradeOther: trade.id === 'other' ? trade.label : '',
    businessType: trade.label,
    job,
    draft: {
      caption: oldCaption,
      cta: typeof plan.cta === 'string' ? plan.cta : '',
      dmReply: typeof plan.dm_reply === 'string' ? plan.dm_reply : '',
      hashtags: Array.isArray(plan.hashtags) ? plan.hashtags : [],
    },
  });

  if (!post) return parsed;

  const best = parsed.best_output;
  const replaceBest =
    best && (!best.content || best.content === oldCaption);

  return {
    ...parsed,
    production_plan: {
      ...plan,
      caption: post.caption,
      cta: post.cta,
      dm_reply: post.dmReply,
      hashtags: post.hashtags,
    },
    monetization: {
      ...(parsed.monetization || {}),
      cta_strategy: post.cta,
    },
    best_output: replaceBest ? { ...best, content: post.caption } : best,
  };
}

function withSentence(trade: ServiceTrade): ResolvedTrade {
  return {
    ...trade,
    ctaSentence: ctaSentenceFor(trade.ctaStyle, trade.ctaKeyword),
  };
}

function customTrade(label: string): ResolvedTrade {
  const clean = label.replace(/\s+/g, ' ').trim().slice(0, 60);
  const token = toHashtagToken(clean);
  const hashtags = uniqueTags([
    token ? `#${token}` : '#LocalService',
    '#LocalService',
    '#ServiceBusiness',
    '#SupportLocal',
    '#SmallBusiness',
    '#BeforeAndAfter',
    '#LocalPros',
    '#WorkWorthShowing',
  ]);
  const trade: ServiceTrade = {
    id: 'other',
    label: clean,
    category: 'Other',
    aliases: [],
    ctaStyle: 'dm',
    ctaKeyword: 'INFO',
    mention: [clean],
    voice: `Talk about the finished ${clean} work in the photo. Invite a DM. Do not invent prices or reviews.`,
    bridge: `This is the ${clean} work, and it is the part worth posting.`,
    dmReply: `Thanks for the message. What should I know about the job?`,
    hashtags,
  };
  return withSentence(trade);
}

function composeTradePost(trade: ResolvedTrade, job: string): TradePost {
  const lead = jobLead(job);
  const opening = lead
    ? `${lead}.`
    : `${trade.label}: the finished job from today.`;
  let caption = `${opening}\n\n${trade.bridge}\n\n${trade.ctaSentence}`;
  if (!mentionsTrade(caption, trade)) {
    caption = `${trade.label}.\n\n${caption}`;
  }

  return {
    tradeId: trade.id,
    tradeLabel: trade.label,
    caption,
    cta: trade.ctaKeyword,
    dmReply: trade.dmReply,
    hashtags: uniqueTags(trade.hashtags).slice(0, 12),
  };
}

function jobLead(job: string): string {
  const cleaned = job
    .replace(/\$\s?\d[\d,]*(?:\.\d{2})?/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  const sentence = cleaned.split(/(?<=[.!?])\s/)[0] || cleaned;
  const trimmed = sentence.replace(/[.!?]+$/, '').trim();
  if (trimmed.length <= 140) return trimmed;
  return `${trimmed.slice(0, 137).trim()}...`;
}

function mentionsTrade(caption: string, trade: ResolvedTrade): boolean {
  const phrases = trade.mention.filter(Boolean);
  const haystack = caption.toLowerCase();
  return phrases.some((phrase) => haystack.includes(phrase.toLowerCase()));
}

function ctaFits(caption: string, style: CtaStyle): boolean {
  if (style === 'book') return /\bbook\b/i.test(caption);
  if (style === 'quote') return /\bquote\b/i.test(caption);
  if (style === 'call') return /\bcall\b/i.test(caption);
  return /\bdm\b/i.test(caption);
}

function foreignTerms(text: string, job: string, tradeId: string): string[] {
  const hits: string[] = [];
  for (const rule of FOREIGN_RULES) {
    if (rule.allow.includes(tradeId)) continue;
    if (!ruleHits(text, rule)) continue;
    if (ruleHits(job, rule)) continue;
    const match = text.match(rule.pattern);
    hits.push(match?.[0] || rule.needles[0] || 'other trade');
  }
  return hits;
}

function ruleHits(text: string, rule: ForeignRule): boolean {
  if (rule.pattern.test(text)) return true;
  const tags = text.match(/#[A-Za-z0-9]+/g) || [];
  return tags.some((tag) => {
    const compact = tag.toLowerCase().replace(/[^a-z0-9]/g, '');
    return rule.needles.some((needle) => {
      if (needle.length < 4) return false;
      if (compact === needle || compact.startsWith(needle)) return true;
      return needle.length >= 8 && compact.includes(needle);
    });
  });
}

function normalizeCta(value: string | undefined, fallback: string): string {
  const cleaned = (value || '')
    .replace(/^dm\s+/i, '')
    .replace(/^call\s+/i, '')
    .replace(/[^a-z0-9]/gi, ' ')
    .trim();
  const word = cleaned.split(/\s+/)[0] || '';
  if (!word || word.length > 16) return fallback;
  return word.toUpperCase();
}

function toHashtagToken(label: string): string {
  return label
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
}

function uniqueTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const tag of tags) {
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    if (!/^#[A-Za-z0-9]+$/.test(tag)) continue;
    seen.add(key);
    unique.push(tag);
  }
  return unique;
}
