import {
  matchServiceTrade,
  SERVICE_TRADES,
  type CtaStyle,
  type ServiceTrade,
} from './serviceTrades.ts';
import {
  channelPostsToApi,
  extractArea,
  finalizeChannelPosts,
  type ChannelPosts,
} from './channelPosts.ts';
import {
  auditDmText,
  bannedPhraseHits,
  dedupeRepeatedText,
  factText,
  isGenericUploadJob,
  isStockCloser,
  isWeakPhotoJob,
  polishOwnerText,
  sharedWordCount,
} from './tradeQuality.ts';
import {
  formatFacebookCaption,
  hookFromJobFacts,
  isBoilerplateJobNote,
  naturalCtaSentence,
  polishGeneratedCaption,
} from './postCopy.ts';
import { needsHumanMediaCaptionRewrite } from './mediaCaptionQuality.ts';

export function hardAccuracyIssues(text: string, job: string): string[] {
  const issues: string[] = [];
  if (/\$\s?\d/.test(text) && !/\$\s?\d/.test(job)) issues.push('invented price');
  if (/\b(guarantee\w*|warranty)\b/i.test(text) && !/\b(guarantee|warranty)\b/i.test(job)) {
    issues.push('invented guarantee');
  }
  if (/\b(\d+\s*years?|years? in business|decades?)\b/i.test(text) && !/\byears?\b/i.test(job)) {
    issues.push('invented years');
  }
  if (/\b(5[- ]stars?|five stars|testimonial|customers? love|clients? love)\b/i.test(text)) {
    issues.push('invented review');
  }
  if (
    /\b(licensed and insured|fully licensed|certified|bonded)\b/i.test(text) &&
    !/\b(licensed|certified|bonded)\b/i.test(job)
  ) {
    issues.push('invented certification');
  }
  const place = extractArea(text);
  const placeName = place.split(',')[0]?.trim() || '';
  if (placeName && !job.toLowerCase().includes(placeName.toLowerCase())) {
    issues.push('invented location');
  }
  return issues;
}

const DONE_CLAIM =
  /\b(installed|installing|just finished|finished up|finished setting|wrapped up|we(?:'re| are) cleaning|cleaned (?:it|them|this|the)|replaced|repaired|serviced)\b/i;

function workIsDone(job: string, visible: string): boolean {
  if (/status:\s*done\b/i.test(visible)) return true;
  return /\b(done|finished|installed|replaced|repaired|cleaned|completed|is cut|we cut|mowed|sealed)\b/i.test(
    job
  );
}

function stripHardSentences(
  text: string,
  job: string,
  visible = '',
  keyword = '',
  dropUngrounded = false
): string {
  const source = `${job}\n${visible}`;
  const allowDone = workIsDone(job, visible);
  const keywordRe = keyword ? new RegExp('\\b' + keyword + '\\b', 'i') : null;
  const parts = text.split(/\n+/);
  const kept = parts
    .map((part) => {
      const sentences = part.match(/[^.!?]+[.!?]*/g) || [part];
      return sentences
        .filter((sentence) => {
          if (hardAccuracyIssues(sentence, job).length > 0) return false;
          if (/\bfree\b/i.test(sentence) && !/\bfree\b/i.test(job)) return false;
          if (/\b(same[- ]day|24\/7)\b/i.test(sentence) && !/\b(same[- ]day|24\/7)\b/i.test(job)) {
            return false;
          }
          if (/\[[^\]]+\]/.test(sentence)) return false;
          if (!allowDone && DONE_CLAIM.test(sentence) && !DONE_CLAIM.test(job)) return false;
          if (
            isWeakPhotoJob(job) &&
            /\b(packed|lineup|line of|in the mix|spotless|fresh ingredients|organized and stocked|all season|tidy|organized)\b/i.test(
              sentence
            )
          ) {
            return false;
          }
          if (isStockCloser(sentence)) return false;
          if (
            dropUngrounded &&
            sharedWordCount(sentence, source) === 0 &&
            !(keywordRe && keywordRe.test(sentence))
          ) {
            return false;
          }
          return true;
        })
        .join('')
        .trim();
    })
    .filter(Boolean);
  return kept.join('\n\n').trim();
}

export type TradePostInput = {
  tradeId?: string;
  tradeOther?: string;
  businessType?: string;
  job: string;
  neighborGreeting?: boolean;
};

export type TradePostDraft = {
  caption?: string;
  cta?: string;
  dmReply?: string;
  followUp?: string;
  hashtags?: string[];
  googleBusiness?: string;
  nextdoor?: string;
  tiktok?: string;
  facebookCaption?: string;
  visible?: string;
  onScreen?: string;
};

export type TradePostMeta = {
  captionSource: 'model' | 'template';
  dmSource: 'model' | 'template';
  captionIssues: string[];
  dmIssues: string[];
};

export type TradePost = {
  tradeId: string;
  tradeLabel: string;
  caption: string;
  facebookCaption?: string;
  cta: string;
  dmReply: string;
  hashtags: string[];
  followUp?: string;
  channelPosts?: ChannelPosts;
  meta?: TradePostMeta;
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
const UNSTATED_PROMISE =
  /\b(?:free (?:quote|estimate|inspection|consult(?:ation)?|visit|assessment|trial|shipping)|no[- ]obligation|same[- ]day|24\/7|fully (?:licensed|insured)|licensed and insured|satisfaction)\b/i;
const REVIEW =
  /\b(?:5[- ]stars?|five stars|testimonial|customers? love|clients? love|customers? say|clients? say|rated)\b/i;

export function ctaSentenceFor(style: CtaStyle, keyword: string): string {
  if (style === 'book') {
    return `Comment or DM "${keyword}" and tell me what you want to book.`;
  }
  if (style === 'quote') {
    return `Comment or DM "${keyword}" and tell me the job details.`;
  }
  if (style === 'call') {
    return `Comment or DM "${keyword}" and tell me what you need help with.`;
  }
  return naturalCtaSentence(keyword);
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

export function buildTradePrompt(trade: ResolvedTrade | null, job = ''): string {
  if (!trade) return '';

  const avoid =
    trade.id === 'barbers'
      ? 'Do not use lawn, mulch, mowing, nail, lash, detailing, or house-cleaning words.'
      : 'Stay in this trade. Do not name a different service, and do not copy sample captions written for another trade.';
  const tags = hashtagsFor(trade, job);

  return `
SELECTED SERVICE TRADE (overrides examples about other trades):
Trade: ${trade.label}
Category: ${trade.category}
How to write: ${trade.voice}
${avoid}
The caption must mention ${trade.label} in that trade's own words and stay short enough for Instagram (a few lines, under 700 characters).
Use at most 5 hashtags. Mix a trade tag, a local tag, and tags for what this job actually is.
The caption MUST include this exact call to action, in these words: "${trade.ctaSentence}"
Put the keyword in quotes. Never write an all-caps keyword bare in the middle of a sentence, such as "Want a ${trade.ctaKeyword} for your project?"
Do not replace it with a generic line such as "DM QUOTE and tell me the job details" or "DM BOOK and tell me what you want to book" unless that exact sentence is the call to action above.
Do not paste the owner's job note as the first sentence. Open with a specific visible detail, reworded.
production_plan.cta must be the single keyword ${trade.ctaKeyword}.
Write a separate Facebook caption: warmer, a little more local, no hashtags, and not the same string as the Instagram caption.
DM reply to use if you are unsure: ${trade.dmReply}
Hashtags: use these for this job. Each starts with #, has no spaces, and none are repeated. Do not add a tag for a material or service the job description does not mention. Do not use #Shingles unless the job says shingles. If the job says metal roof, use #MetalRoof and do not use #Shingles.
${tags.join(' ')}
Never invent a price, a dollar amount, a guarantee, a review, a star rating, a customer quote, or placeholder text such as [Name], [PRICE], [LINK], or [yourtown].
If this trade is not landscaping, auto detailing, nails, or house cleaning, ignore sample captions in this prompt about those trades.
Center the caption on the specific job in the content idea: say what was done, using the owner's own details. Do not write maintenance tips, general advice, or a question to the reader.
State only facts that are in the job description or the photos. Do not add years, seasons, durability, safety, health, savings, or comfort claims, and do not add materials, tools, or parts that were not mentioned.
Write in plain owner voice, short sentences, no hype words such as perfect, flawless, stunning, or best.
The DM reply is short, specific to this job, asks one or two scoping questions, and makes no promise about price, timing, or free work.
`.trim();
}

export function generateTradePost(
  input: TradePostInput & { draft?: TradePostDraft }
): TradePost | null {
  const trade = resolveServiceTrade(input);
  if (!trade) return null;

  const composed = composeTradePost(trade, input.job);
  const draft = input.draft;
  const facts = factText(input.job, draft?.visible);
  const draftCaption = polishOwnerText((draft?.caption || '').trim());
  const draftDm = polishOwnerText((draft?.dmReply || '').trim());
  const draftFollowUp = polishOwnerText((draft?.followUp || '').trim());
  const draftFacebook = polishOwnerText((draft?.facebookCaption || '').trim());

  const cleanedCaption = draftCaption
    ? stripHardSentences(draftCaption, input.job, draft?.visible || '', trade.ctaKeyword, true)
    : '';
  const captionIssues: string[] = cleanedCaption
    ? hardAccuracyIssues(cleanedCaption, input.job)
    : ['no caption'];
  let caption = composed.caption;
  let captionSource: 'model' | 'template' = 'template';
  if (cleanedCaption && captionIssues.length === 0) {
    caption = polishGeneratedCaption(ensureCta(cleanedCaption, trade), {
      job: input.job,
      keyword: trade.ctaKeyword,
      ctaSentence: trade.ctaSentence,
    });
    if (needsHumanMediaCaptionRewrite(caption)) {
      caption = polishGeneratedCaption(caption, {
        job: input.job,
        keyword: trade.ctaKeyword,
        ctaSentence: trade.ctaSentence,
      });
    }
    captionSource = 'model';
  }

  const dmIssues = draftDm
    ? auditDmText(draftDm, facts)
    : ['no DM reply'];
  const dmOk = dmIssues.length === 0;
  const followUpOk =
    draftFollowUp.length > 0 && auditDmText(draftFollowUp, input.job).length === 0;
  const hashtags =
    captionSource === 'model'
      ? hashtagsFor(trade, input.job, draft?.hashtags || [])
      : composed.hashtags;
  const scrub = (value: string) =>
    stripHardSentences(value, input.job, draft?.visible || '', trade.ctaKeyword);
  const modelTiktok = withOnScreen(scrub(draft?.tiktok || ''), draft?.onScreen || '');

  const facebookCaption = polishGeneratedCaption(
    draftFacebook && hardAccuracyIssues(draftFacebook, input.job).length === 0
      ? draftFacebook
      : formatFacebookCaption(caption, {
          tradeLabel: trade.label,
          keyword: trade.ctaKeyword,
          ctaSentence: trade.ctaSentence,
        }),
    {
      job: input.job,
      keyword: trade.ctaKeyword,
      ctaSentence: trade.ctaSentence,
    }
  );

  return {
    ...composed,
    caption,
    facebookCaption:
      facebookCaption && facebookCaption !== caption
        ? facebookCaption
        : formatFacebookCaption(caption, {
            tradeLabel: trade.label,
            keyword: trade.ctaKeyword,
            ctaSentence: trade.ctaSentence,
          }),
    dmReply: dmOk ? draftDm : composed.dmReply,
    followUp: followUpOk ? draftFollowUp : undefined,
    hashtags,
    channelPosts: finalizeChannelPosts(
      captionSource === 'model'
        ? {
            google_business: scrub(draft?.googleBusiness || ''),
            nextdoor: scrub(draft?.nextdoor || ''),
            tiktok: modelTiktok,
          }
        : undefined,
      {
        caption,
        cta: trade.ctaKeyword,
        tradeLabel: trade.label,
        hashtags,
        context: input.job,
        neighborGreeting: input.neighborGreeting,
      }
    ),
    meta: {
      captionSource,
      dmSource: dmOk ? 'model' : 'template',
      captionIssues,
      dmIssues,
    },
  };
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
  if (!/\b(dm|call|book|quote|comment|message|order|inspection|route)\b/i.test(caption)) {
    issues.push('caption missing a call to action');
  }
  if (
    trade &&
    !captionHasCta(caption, trade.ctaSentence) &&
    !new RegExp('\\b' + trade.ctaKeyword + '\\b', 'i').test(caption)
  ) {
    issues.push(`caption CTA is not the ${trade.label} line`);
  }
  if (trade && !mentionsTrade(caption, trade) && sharedWordCount(caption, job) < 2) {
    issues.push(`caption does not mention ${trade.label}`);
  }
  if (!dm.trim()) issues.push('missing DM reply');
  if (PLACEHOLDER.test(joined)) issues.push('placeholder text');
  if (PRICE.test(joined)) issues.push('made-up price');
  if (GUARANTEE.test(joined)) issues.push('guarantee');
  const promise = joined.match(UNSTATED_PROMISE);
  if (promise && !UNSTATED_PROMISE.test(job)) {
    issues.push(`unstated promise: ${promise[0]}`);
  }
  if (REVIEW.test(joined)) issues.push('made-up review');
  if (jobIsNonShingleRoof(job) && /\bshingles?\b/i.test(joined)) {
    issues.push('shingle language on a non-shingle roof');
  }

  const foreign = foreignTerms(joined, job, post.tradeId);
  if (foreign.length) {
    issues.push(`wrong-trade words: ${foreign.join(', ')}`);
  }

  const tags = post.hashtags || [];
  if (tags.length < 3 || tags.length > 5) {
    issues.push(`hashtag count ${tags.length} is outside 3-5`);
  }
  if (bannedPhraseHits(caption).length || bannedPhraseHits(dm).length) {
    issues.push('banned phrase');
  }
  const seen = new Set<string>();
  for (const tag of tags) {
    if (!/^#[A-Za-z0-9]+$/.test(tag)) {
      issues.push(`invalid hashtag ${tag}`);
      continue;
    }
    if (isJunkHashtag(tag)) {
      issues.push(`junk hashtag ${tag}`);
    }
    const key = tag.toLowerCase();
    if (seen.has(key)) issues.push(`duplicate hashtag ${tag}`);
    seen.add(key);
  }

  if (trade) {
    const allowed = new Set(
      hashtagsFor(trade, job, tags).map((tag) => tag.toLowerCase())
    );
    for (const tag of tags) {
      if (!allowed.has(tag.toLowerCase())) {
        issues.push(`hashtag ${tag} does not fit this ${trade.label} job`);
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
    facebook_caption?: string;
    cta?: string;
    dm_reply?: string;
    hashtags?: string[];
    channel_posts?: {
      google_business?: string;
      nextdoor?: string;
      tiktok?: string;
    };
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
      facebookCaption:
        typeof plan.facebook_caption === 'string' ? plan.facebook_caption : '',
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
      facebook_caption: post.facebookCaption,
      cta: post.cta,
      dm_reply: post.dmReply,
      hashtags: post.hashtags,
      ...(post.channelPosts
        ? { channel_posts: channelPostsToApi(post.channelPosts) }
        : {}),
    },
    monetization: {
      ...(parsed.monetization || {}),
      cta_strategy: post.cta,
    },
    best_output: replaceBest ? { ...best, content: post.caption } : best,
  };
}

const TRADE_CTA: Record<string, { keyword: string; sentence: string }> = {
  landscaping: { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me which part of the yard you want done.' },
  'lawn-care': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" for the next lawn cut.' },
  'tree-service': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me which tree needs work.' },
  'pressure-washing': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me what you want pressure washed.' },
  'window-cleaning': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" for a window cleaning visit.' },
  roofing: { keyword: 'INSPECT', sentence: 'Comment or DM "INSPECT" and tell me what is going on with your roof.' },
  gutters: { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" if these gutters need a cleaning or a new run.' },
  painting: { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me which rooms or which side of the house to paint.' },
  fencing: { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me how much fencing you need.' },
  decks: { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" for a new deck or a refinish.' },
  'pavers-hardscaping': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me if this is a patio, a walk, or pavers.' },
  'holiday-lights': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" to get holiday lights on the house.' },
  hvac: { keyword: 'CALL', sentence: 'Comment or DM "CALL" and tell me if the HVAC is out or this is a new system.' },
  plumbing: { keyword: 'CALL', sentence: 'Comment or DM "CALL" and tell me if this is a leak, a faucet, or a clog.' },
  electrical: { keyword: 'CALL', sentence: 'Comment or DM "CALL" and tell me what electrical work you need.' },
  handyman: { keyword: 'CALL', sentence: 'Comment or DM "CALL" and tell me what is on the handyman list.' },
  remodeling: { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me which room you want to remodel.' },
  flooring: { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me which rooms need new flooring.' },
  'cabinets-countertops': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" for cabinets, a countertop, or both.' },
  tile: { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me if this is a backsplash, a floor, or a shower.' },
  'epoxy-garage-floors': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" for this epoxy garage floor.' },
  'house-cleaning': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me which rooms to include in the house cleaning.' },
  'carpet-cleaning': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me how many rooms need carpet cleaning.' },
  'junk-removal': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me what you need hauled off.' },
  moving: { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me your moving date.' },
  'home-organizing': { keyword: 'BOOK', sentence: 'Comment or DM "BOOK" for a home organizing session.' },
  'pool-service': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me about your pool and what it needs.' },
  'pest-control': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me what pest control should look for.' },
  solar: { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" for a look at solar on this roof.' },
  'garage-doors': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" if the garage door is off track or you want a new one.' },
  'auto-detailing': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" with the vehicle and whether you want the interior, the exterior, or both.' },
  'ceramic-coating': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" for a ceramic coating on this vehicle.' },
  'window-tint': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me the vehicle and how dark you want the window tint.' },
  wraps: { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" and tell me if you want a full wrap or a partial.' },
  'mobile-mechanics': { keyword: 'CALL', sentence: 'Comment or DM "CALL" and tell me what the vehicle is doing.' },
  barbers: { keyword: 'BOOK', sentence: 'Comment or DM "BOOK" for your next cut.' },
  'hair-stylists': { keyword: 'BOOK', sentence: 'Comment or DM "BOOK" for your next color or cut.' },
  'nails-and-salons': { keyword: 'BOOK', sentence: 'Comment or DM "BOOK" for your next set.' },
  'lash-and-brow': { keyword: 'BOOK', sentence: 'Comment or DM "BOOK" for your next lash or brow appointment.' },
  tattoo: { keyword: 'BOOK', sentence: 'Comment or DM "BOOK" to talk through the tattoo.' },
  'med-spas': { keyword: 'BOOK', sentence: 'Comment or DM "BOOK" for a med spa consult.' },
  'pet-grooming': { keyword: 'BOOK', sentence: 'Comment or DM "BOOK" for your pet\'s next groom.' },
  'dog-training': { keyword: 'BOOK', sentence: 'Comment or DM "BOOK" for a dog training session.' },
  florists: { keyword: 'BOOK', sentence: 'Comment or DM "BOOK" for the bouquet and tell me the date.' },
  'event-decor': { keyword: 'QUOTE', sentence: 'Comment or DM "QUOTE" with the date and the kind of event decor.' },
  bakers: { keyword: 'ORDER', sentence: 'Comment or DM "ORDER" for your next event.' },
};

const JOB_HASHTAGS: { trades: string[]; when: RegExp; tag: string }[] = [
  { trades: ['landscaping', 'pavers-hardscaping'], when: /\bpavers?\b/i, tag: '#Pavers' },
  { trades: ['landscaping', 'pavers-hardscaping'], when: /\bpatio\b/i, tag: '#Patio' },
  { trades: ['landscaping', 'pavers-hardscaping'], when: /fire\s*pit/i, tag: '#FirePit' },
  { trades: ['landscaping', 'pavers-hardscaping'], when: /hardscap/i, tag: '#Hardscaping' },
  { trades: ['landscaping', 'lawn-care'], when: /\bback\s*yard|backyard\b/i, tag: '#Backyard' },
  {
    trades: ['landscaping', 'lawn-care', 'pavers-hardscaping', 'house-cleaning'],
    when: /before\s*(?:and|&|\/)\s*after|before\/after/i,
    tag: '#BeforeAndAfter',
  },
  { trades: ['roofing'], when: /shingle/i, tag: '#Shingles' },
  { trades: ['roofing'], when: /\bmetal\b/i, tag: '#MetalRoof' },
  { trades: ['roofing'], when: /\bridge\b/i, tag: '#RidgeCap' },
  { trades: ['roofing'], when: /\bleak\b/i, tag: '#RoofLeak' },
  { trades: ['barbers'], when: /\bfade\b/i, tag: '#SkinFade' },
  { trades: ['barbers'], when: /lineup/i, tag: '#Lineup' },
  { trades: ['barbers'], when: /\bbeard\b/i, tag: '#BeardTrim' },
  { trades: ['pressure-washing'], when: /driveway/i, tag: '#DrivewayWash' },
  { trades: ['pressure-washing'], when: /\bwalk\b/i, tag: '#WalkwayWash' },
  { trades: ['epoxy-garage-floors'], when: /flake/i, tag: '#FlakeFloor' },
  { trades: ['painting'], when: /interior|living room|bedroom|kitchen|bath/i, tag: '#InteriorPainting' },
  { trades: ['painting'], when: /exterior|siding|outside/i, tag: '#ExteriorPainting' },
  { trades: ['fencing'], when: /wood|cedar|pine/i, tag: '#WoodFence' },
  { trades: ['flooring'], when: /hardwood|oak/i, tag: '#HardwoodFloors' },
  { trades: ['flooring'], when: /\blvp\b|vinyl/i, tag: '#LVP' },
  { trades: ['nails-and-salons'], when: /\bgel\b/i, tag: '#GelNails' },
  { trades: ['decks'], when: /stain/i, tag: '#DeckStaining' },
  { trades: ['auto-detailing'], when: /mobile/i, tag: '#MobileDetailing' },
  { trades: ['hvac'], when: /condenser|cooling|cool/i, tag: '#CoolingInstall' },
  { trades: ['pet-grooming'], when: /doodle|dog/i, tag: '#DogGroom' },
  { trades: ['bakers'], when: /buttercream|cake/i, tag: '#Buttercream' },
  { trades: ['mobile-mechanics'], when: /brake/i, tag: '#BrakeJob' },
];

const GATED_HASHTAGS: { match: RegExp; support: RegExp; deny?: RegExp }[] = [
  { match: /^yardtransformation$/, support: /before\s*(?:and|&|\/)\s*after|before\/after/i },
  { match: /^beforeandafter$/, support: /before\s*(?:and|&|\/)\s*after|before\/after/i },
  {
    match: /^curbappeal$/,
    support: /\b(curb|front yard|front of (?:the )?house|driveway|street view|from the curb)\b/i,
    deny: /\b(backyard|back yard|patio|fire pit)\b/i,
  },
  {
    match: /^landscapemaintenance$/,
    support: /\b(maintain|maintenance|mow(?:ing)?|cleanup|clean[- ]up|trim(?:med)?|edg(?:e|ing)|mulch)\b/i,
    deny: /\b(patio|pavers?|hardscap\w*|fire pit|install(?:ed|ation)?)\b/i,
  },
  { match: /^shingles$/, support: /shingle/i },
  { match: /^metalroof$/, support: /\bmetal\b/i },
  { match: /^ridgecap$/, support: /\bridge\b/i },
  { match: /^roofleak$/, support: /\bleak\b/i },
  { match: /^skinfade$/, support: /\bfade\b/i },
  { match: /^lineup$/, support: /lineup/i },
  { match: /^beardtrim$/, support: /\bbeard\b/i },
  { match: /^drivewaywash$/, support: /driveway/i },
  { match: /^walkwaywash$/, support: /\bwalk\b/i },
  { match: /^flakefloor$/, support: /flake/i },
  { match: /^interiorpainting$/, support: /interior|living room|bedroom|kitchen|bath/i },
  { match: /^exteriorpainting$/, support: /exterior|siding|outside/i },
  { match: /^woodfence$/, support: /wood|cedar|pine/i },
  { match: /^hardwoodfloors$/, support: /hardwood|oak/i },
  { match: /^lvp$/, support: /lvp|vinyl/i },
  { match: /^gelnails$/, support: /\bgel\b/i },
  { match: /^deckstaining$/, support: /stain/i },
  { match: /^mobiledetailing$/, support: /mobile/i },
  { match: /^coolinginstall$/, support: /cool/i },
  { match: /^doggroom$/, support: /dog|doodle/i },
  { match: /^buttercream$/, support: /buttercream|cake/i },
  { match: /^brakejob$/, support: /brake/i },
];

function withSentence(trade: ServiceTrade): ResolvedTrade {
  if (trade.id === 'other') {
    return {
      ...trade,
      ctaKeyword: 'INFO',
      ctaSentence: `Comment or DM "INFO" and tell me what you need done.`,
    };
  }
  const spec = TRADE_CTA[trade.id];
  if (!spec) {
    return {
      ...trade,
      ctaSentence: ctaSentenceFor(trade.ctaStyle, trade.ctaKeyword),
    };
  }
  return {
    ...trade,
    ctaKeyword: spec.keyword,
    ctaSentence: spec.sentence,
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
    bridge: 'Finished this ' + clean + ' job today.',
    dmReply: `Thanks for reaching out about ${clean}. What do you want done, and is there a date in mind?`,
    hashtags,
  };
  return withSentence(trade);
}

function withOnScreen(tiktok: string, onScreen: string): string {
  if (/on-screen text\s*:/i.test(tiktok)) return tiktok.trim();
  const line = onScreen.replace(/\s+/g, ' ').trim();
  if (!line) return tiktok.trim();
  return `${tiktok.trim()}\n\nOn-screen text: ${line}`.trim();
}

function captionFromJob(job: string, trade: ResolvedTrade): string {
  const cleaned = job
    .replace(/\$\s?\d[\d,]*(?:\.\d{2})?/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || isGenericUploadJob(cleaned) || isBoilerplateJobNote(cleaned)) {
    return fallbackOwnerCaption(trade, cleaned);
  }
  if (isWeakPhotoJob(cleaned)) {
    const note = cleaned.replace(/[.!?]+$/, '');
    return `On site today. ${note.charAt(0).toUpperCase()}${note.slice(1)}.`;
  }
  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
    .slice(0, 2);
  let text = sentences.join(' ');
  if (!/[.!?]$/.test(text)) text += '.';
  if (text.length > 320) {
    text = `${text.slice(0, 300).replace(/\s+\S*$/, '').replace(/[,:;]+$/, '')}.`;
  }
  const hook = hookFromJobFacts(cleaned);
  const body = (hook || text).replace(/[.!?]+$/, '');
  return `${body.charAt(0).toUpperCase()}${body.slice(1)}. We finished this ${trade.label.toLowerCase()} job and left it ready to show.`
    .replace(/\s+/g, ' ')
    .trim();
}

function fallbackOwnerCaption(trade: ResolvedTrade, job: string): string {
  const tradeName = trade.label.toLowerCase();
  if (/\bpatio|pavers?|fire pit|hardscap/i.test(job) || trade.id === 'pavers-hardscaping') {
    return `Stone, layout, and a finished place to sit. We wrapped this ${tradeName} job and the work is ready to show.`;
  }
  if (/\bdetail(?:ing)?|car wash|vehicle/i.test(job) || trade.id === 'auto-detailing') {
    return `The vehicle is cleaned up and ready to show. This ${tradeName} job is the kind of work we put our name on.`;
  }
  if (/\bnails?\b|manicure/i.test(job) || trade.id === 'nails-and-salons') {
    return `Fresh set, clean shape, and the details lined up. This ${tradeName} work is ready for a close look.`;
  }
  if (/\byard|lawn|landscap|mulch|hedge|edg/i.test(job) || trade.id === 'landscaping' || trade.id === 'lawn-care') {
    return `Beds cleaned up, edges cut, and the yard ready to show. This ${tradeName} job is finished and ready to post.`;
  }
  if (/\bhouse cleaning|home cleaning|cleaned the|deep clean/i.test(job) || trade.id === 'house-cleaning') {
    return `The space is reset and ready to use. We finished this ${tradeName} job and left it in shape.`;
  }
  return `${trade.bridge} This ${tradeName} job is finished and ready to show.`;
}

function composeTradePost(trade: ResolvedTrade, job: string): TradePost {
  let body = captionFromJob(job, trade);
  if (!mentionsTrade(body, trade) && sharedWordCount(body, job) < 2) {
    body = `${body.replace(/[.]+$/, '')}. ${trade.label}.`;
  }
  const caption = polishGeneratedCaption(`${body}\n\n${trade.ctaSentence}`, {
    job,
    keyword: trade.ctaKeyword,
    ctaSentence: trade.ctaSentence,
  });
  const facebookCaption = formatFacebookCaption(caption, {
    tradeLabel: trade.label,
    keyword: trade.ctaKeyword,
    ctaSentence: trade.ctaSentence,
  });

  return {
    tradeId: trade.id,
    tradeLabel: trade.label,
    caption,
    facebookCaption,
    cta: trade.ctaKeyword,
    dmReply: trade.dmReply,
    hashtags: hashtagsFor(trade, job),
  };
}

function mentionsTrade(caption: string, trade: ResolvedTrade): boolean {
  const phrases = trade.mention.filter(Boolean);
  const haystack = caption.toLowerCase();
  return phrases.some((phrase) => haystack.includes(phrase.toLowerCase()));
}

function captionHasCta(caption: string, sentence: string): boolean {
  const wanted = sentence.toLowerCase().replace(/[.!?]+$/g, '').trim();
  const haystack = caption.toLowerCase().replace(/[.!?]+/g, '');
  return haystack.includes(wanted.replace(/[.!?]+/g, ''));
}

const CLOSER_LINES: Record<string, string[]> = {
  QUOTE: [
    "DM us 'QUOTE' with what you want done.",
    "Message us 'QUOTE' and tell us the size of the job.",
    "Send 'QUOTE' if you want this at your place.",
  ],
  CALL: [
    "DM us 'CALL' and tell us what's going on.",
    "Message 'CALL' if you want us to take a look.",
  ],
  BOOK: [
    'Book with us and tell us what you want.',
    "Message 'BOOK' with the service you want.",
  ],
  INSPECT: ["DM us 'INSPECT' and tell us what you're seeing."],
  ORDER: ["DM us 'ORDER' and tell us what you need."],
  INFO: ["DM us 'INFO' and tell us what you need done."],
};

function ensureCta(caption: string, trade: ResolvedTrade): string {
  if (captionHasCta(caption, trade.ctaSentence)) return caption;
  if (new RegExp('\\b' + trade.ctaKeyword + '\\b', 'i').test(caption)) return caption;
  const lines = CLOSER_LINES[trade.ctaKeyword] || [`DM us '${trade.ctaKeyword}' and tell us what you need.`];
  let pick = 0;
  for (const mark of caption) pick = (pick + mark.charCodeAt(0)) % lines.length;
  return `${caption.trim()} ${lines[pick]}`;
}

export function hashtagsFor(
  trade: ResolvedTrade,
  job: string,
  modelTags: string[] = []
): string[] {
  const context = `${job} ${trade.label}`;
  const base = trade.id === 'other' ? otherBaseTags(trade.label) : trade.hashtags;
  const fromJob = JOB_HASHTAGS.filter((rule) => {
    if (!rule.trades.includes(trade.id)) return false;
    if (rule.tag === '#Shingles') return jobMentionsShingles(job);
    return rule.when.test(job);
  }).map((rule) => rule.tag);
  const fromWords = trade.id === 'other' ? jobWordTags(job, trade.label) : [];
  const model = modelTags
    .map((tag) => (tag.startsWith('#') ? tag : `#${tag}`))
    .filter((tag) => tagSupported(tag, context) && !isJunkHashtag(tag));
  const area = extractArea(job);
  const city = area ? toHashtagToken(area.split(',')[0]) : '';
  const local = city ? [`#${city}${toHashtagToken(trade.label) || 'Local'}`] : [];
  return uniqueTags([...local, ...fromJob, ...fromWords, ...base, ...model])
    .filter((tag) => tagSupported(tag, context) && !isJunkHashtag(tag))
    .slice(0, 5);
}

function otherBaseTags(label: string): string[] {
  const token = toHashtagToken(label) || 'LocalTrade';
  const first = toHashtagToken(label.split(/\s+/).find((word) => word.length > 3) || label);
  return uniqueTags([
    `#${token}`,
    `#Local${token}`,
    `#${token}Pros`,
    `#Book${token}`,
    first && first !== token ? `#${first}Work` : '',
    '#BeforeAndAfter',
    '#SupportLocal',
  ]);
}

const VETTED_JOB_NOUNS = [
  'brick',
  'flue',
  'crown',
  'mortar',
  'stone',
  'concrete',
  'metal',
  'tile',
  'wood',
  'glass',
  'kitchen',
  'bathroom',
  'driveway',
  'patio',
  'chimney',
  'ladder',
  'truck',
  'bouquet',
  'cake',
  'chair',
] as const;

function jobWordTags(job: string, label: string): string[] {
  const labelWords = new Set(label.toLowerCase().split(/\s+/));
  const tags: string[] = [];
  for (const noun of VETTED_JOB_NOUNS) {
    if (labelWords.has(noun)) continue;
    if (!new RegExp(`\\b${noun}\\b`, 'i').test(job)) continue;
    tags.push(`#${noun.charAt(0).toUpperCase()}${noun.slice(1)}`);
    if (tags.length >= 3) break;
  }
  return tags;
}

function jobMentionsShingles(job: string): boolean {
  if (!/\bshingles?\b/i.test(job)) return false;
  const withoutNegation = job.replace(
    /\b(?:no|not|without|non-?)\s+shingles?\b/gi,
    ' '
  );
  return /\bshingles?\b/i.test(withoutNegation);
}

function jobIsNonShingleRoof(job: string): boolean {
  const nonShingle = /\b(metal|standing[- ]seam|tile roof|clay tile|flat roof|tpo|epdm|membrane)\b/i;
  return nonShingle.test(job) && !jobMentionsShingles(job);
}

const JUNK_HASHTAG_WORDS = new Set([
  'swept',
  'removed',
  'brushed',
  'cleaned',
  'finished',
  'showing',
  'posted',
  'done',
  'going',
  'looking',
  'wanted',
  'needed',
  'called',
  'fixed',
  'washed',
  'painted',
  'trimmed',
  'hauled',
]);

function isJunkHashtag(tag: string): boolean {
  const word = tag.replace(/^#/, '').toLowerCase();
  if (JUNK_HASHTAG_WORDS.has(word)) return true;
  return /^[a-z]+ed$/.test(word);
}

function tagSupported(tag: string, context: string): boolean {
  if (!/^#[A-Za-z0-9]+$/.test(tag)) return false;
  const compact = tag.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (compact === 'shingles' && !jobMentionsShingles(context)) return false;
  return !GATED_HASHTAGS.some((rule) => {
    if (!rule.match.test(compact)) return false;
    if (rule.deny && rule.deny.test(context)) return true;
    return !rule.support.test(context);
  });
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

export type TradeWriter = (request: {
  feedback: string[];
  previous?: { caption?: string; dmReply?: string };
}) => Promise<TradePostDraft | null>;

function mergeTradePosts(first: TradePost | null, next: TradePost): TradePost {
  if (!first || !first.meta || !next.meta) return next;
  const useFirstCaption = first.meta.captionSource === 'model';
  const useFirstDm = first.meta.dmSource === 'model';
  return {
    ...next,
    caption: useFirstCaption ? first.caption : next.caption,
    facebookCaption: useFirstCaption
      ? first.facebookCaption || next.facebookCaption
      : next.facebookCaption,
    dmReply: useFirstDm ? first.dmReply : next.dmReply,
    channelPosts: useFirstCaption
      ? first.channelPosts || next.channelPosts
      : next.channelPosts,
    followUp: first.followUp || next.followUp,
    meta: {
      captionSource: useFirstCaption ? 'model' : next.meta.captionSource,
      dmSource: useFirstDm ? 'model' : next.meta.dmSource,
      captionIssues: useFirstCaption ? [] : next.meta.captionIssues,
      dmIssues: useFirstDm ? [] : next.meta.dmIssues,
    },
  };
}

// Asks the model for a caption and DM reply, checks them, and asks once more
// with the problems listed. Templates are used only for what still fails.
export async function writeTradePost(input: TradePostInput & {
  writer: TradeWriter;
  fallbackDraft?: TradePostDraft;
  maxAttempts?: number;
}): Promise<TradePost | null> {
  const trade = resolveServiceTrade(input);
  if (!trade) return null;
  let best: TradePost | null = null;
  let feedback: string[] = [];
  let previous: { caption?: string; dmReply?: string } | undefined;
  const attempts = input.maxAttempts ?? 2;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    let draft: TradePostDraft | null = null;
    try {
      draft = await input.writer({ feedback, previous });
    } catch {
      draft = null;
    }
    if (!draft) {
      feedback = ['The previous reply was not valid JSON with caption and dm_reply.'];
      continue;
    }
    const post = generateTradePost({ ...input, draft });
    if (!post) break;
    best = mergeTradePosts(best, post);
    if (best.meta?.captionSource === 'model' && best.meta.dmSource === 'model') break;
    feedback = [...(post.meta?.captionIssues || []), ...(post.meta?.dmIssues || [])];
    previous = { caption: draft.caption, dmReply: draft.dmReply };
  }
  if (!best) best = generateTradePost(input);
  return best;
}

export function applyTradePostToResponse<T extends {
  production_plan?: {
    caption?: string;
    facebook_caption?: string;
    cta?: string;
    dm_reply?: string;
    follow_up_message?: string;
    hashtags?: string[];
    channel_posts?: {
      google_business?: string;
      nextdoor?: string;
      tiktok?: string;
    };
  };
  best_output?: { content?: string };
  monetization?: { cta_strategy?: string };
}>(parsed: T, post: TradePost): T & { trade_meta?: TradePostMeta } {
  const plan = parsed.production_plan || {};
  const oldCaption = typeof plan.caption === 'string' ? plan.caption : '';
  const best = parsed.best_output;
  const replaceBest = best && (!best.content || best.content === oldCaption);
  const oldFollowUp = typeof plan.follow_up_message === 'string' ? plan.follow_up_message : '';
  return {
    ...parsed,
    production_plan: {
      ...plan,
      caption: post.caption,
      facebook_caption: post.facebookCaption,
      cta: post.cta,
      dm_reply: post.dmReply,
      follow_up_message: post.followUp || dedupeRepeatedText(oldFollowUp),
      hashtags: post.hashtags,
      ...(post.channelPosts
        ? { channel_posts: channelPostsToApi(post.channelPosts) }
        : {}),
    },
    monetization: { ...(parsed.monetization || {}), cta_strategy: post.cta },
    best_output: replaceBest ? { ...best, content: post.caption } : best,
    trade_meta: post.meta,
  };
}
