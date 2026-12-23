import { polishOwnerText } from './tradeQuality.ts';

// Paste-ready versions of one Elua post for Google Business Profile, Nextdoor,
// and TikTok. Built from the caption the user will actually publish, or kept
// from the same generation call when that copy still matches the caption.

export type ChannelPosts = {
  googleBusiness: string;
  nextdoor: string;
  tiktok: string;
};

export type ChannelPostApi = {
  google_business: string;
  nextdoor: string;
  tiktok: string;
};

export type ChannelPostContext = {
  caption: string;
  cta?: string;
  tradeLabel?: string;
  area?: string;
  hashtags?: string[];
  context?: string;
  language?: 'en' | 'es';
};

export type GbpButton = 'Call' | 'Book' | 'Learn more';

const GBP_MAX_WORDS = 300;
const GBP_MAX_CHARS = 1500;
const NEXTDOOR_MAX_CHARS = 1800;

const CLAIM =
  /\$\s?\d|\b\d+\s*(?:dollars|usd)\b|\b(?:guaranteed|guarantee|we promise|100\s*%|5[- ]stars?|five stars|testimonial|customers? love|clients? love|customers? say|clients? say|rated|same[- ]day|24\/7|licensed and insured|free (?:quote|estimate|inspection))\b/i;

const AREA_BLOCK =
  /^(the|a|an|my|our|your|this|that|some|any|front|back|side|house|home|yard|beds|bed|job|jobs|photo|photos|image|images|progress|mind|order|town|general|english|spanish|instagram|facebook|tiktok|nextdoor|google|local|business|service|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|fall|autumn|winter|today|tomorrow|los|las|el|la|un|una|por|con|para|del|que)$/i;

const ES_WORDS =
  /\b(el|la|los|las|un|una|unos|unas|que|para|con|por|del|al|este|esta|estos|estas|trabajo|trabajos|limpieza|vecinos|hola|gracias|quiero|necesito|hecho|hicimos|pusimos|limpiamos)\b/gi;

const EN_WORDS =
  /\b(the|and|with|for|this|that|your|you|we|our|job|finished|photo|photos|before|after)\b/gi;

const STOP = new Set([
  'this',
  'that',
  'with',
  'from',
  'your',
  'have',
  'been',
  'were',
  'they',
  'them',
  'what',
  'when',
  'where',
  'which',
  'about',
  'after',
  'before',
  'into',
  'over',
  'under',
  'just',
  'like',
  'want',
  'need',
  'done',
  'work',
  'today',
  'finished',
  'para',
  'con',
  'por',
  'que',
  'los',
  'las',
  'una',
  'del',
]);

function cleanText(value: unknown) {
  return typeof value === 'string' ? value.replace(/\s+\n/g, '\n').trim() : '';
}

function unique(values: string[]) {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const key = value.toLowerCase();
    if (!value || seen.has(key)) continue;
    seen.add(key);
    result.push(value);
  }
  return result;
}

export function detectPostLanguage(text: string): 'en' | 'es' {
  const es = (text.match(ES_WORDS) || []).length;
  const en = (text.match(EN_WORDS) || []).length;
  if (es >= 3 && es > en) return 'es';
  return 'en';
}

function titleCasePlace(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function extractArea(text: string) {
  const cityState = text.match(
    /\b([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?),\s*([A-Z]{2})\b/
  );
  if (cityState && !AREA_BLOCK.test(cityState[1])) {
    return `${cityState[1]}, ${cityState[2]}`;
  }

  const pattern =
    /\b(?:[Ii]n|[Aa]round|[Nn]ear|[Ss]erving|[Ee]n)\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+){0,2})\b/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    const place = titleCasePlace(match[1]);
    if (!AREA_BLOCK.test(place) && !AREA_BLOCK.test(match[1])) return place;
  }
  return '';
}

export function gbpButtonForCta(cta: string): GbpButton {
  if (/\b(book|reserva|reservar|cita)\b/i.test(cta)) return 'Book';
  if (/\b(call|llama|llamar|phone)\b/i.test(cta)) return 'Call';
  return 'Learn more';
}

function gbpCloser(button: GbpButton, language: 'en' | 'es') {
  if (language === 'es') {
    if (button === 'Call') return 'Llama para preguntar por este trabajo.';
    if (button === 'Book') return 'Reserva si quieres este tipo de trabajo.';
    return 'Más información si quieres este tipo de trabajo.';
  }
  if (button === 'Call') return 'Call to ask about this job.';
  if (button === 'Book') return 'Book if you want this kind of work.';
  return 'Learn more if you want this kind of work.';
}

function hasGbpButton(text: string, language: 'en' | 'es') {
  if (language === 'es') {
    return /\b(llama|llamar|reserva|reservar|más información|mas informacion)\b/i.test(
      text
    );
  }
  return /\b(call|book|learn more|message|dm|quote)\b/i.test(text);
}

export function stripHashtags(text: string) {
  return text
    .replace(/#[\p{L}\p{N}_]+/gu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function claimPhrase(text: string) {
  return text.match(CLAIM)?.[0]?.toLowerCase() || '';
}

export function dropUngroundedClaims(text: string, source: string) {
  const sourceClaim = claimPhrase(source);
  const parts = text.split(/\n+/);
  const kept = parts
    .map((part) =>
      part
        .split(/(?<=[.!?])\s+/)
        .filter((sentence) => {
          const phrase = claimPhrase(sentence);
          if (!phrase) return true;
          return Boolean(sourceClaim) && source.toLowerCase().includes(phrase);
        })
        .join(' ')
        .trim()
    )
    .filter(Boolean);
  return kept.join('\n\n').trim();
}

function limitWords(text: string, maxWords: number) {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return text.trim();
  const clipped = words.slice(0, maxWords).join(' ').replace(/[,:;]+$/, '');
  return /[.!?]$/.test(clipped) ? clipped : `${clipped}.`;
}

function limitChars(text: string, maxChars: number) {
  if (text.length <= maxChars) return text.trim();
  const clipped = text.slice(0, maxChars).replace(/\s+\S*$/, '').replace(/[,:;]+$/, '');
  return /[.!?]$/.test(clipped) ? clipped : `${clipped}.`;
}

function significantWords(text: string) {
  return unique(
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 3 && !STOP.has(word))
  );
}

export function sharesCaptionFacts(text: string, caption: string) {
  const words = significantWords(caption);
  if (words.length === 0) return false;
  const haystack = text.toLowerCase();
  const hits = words.filter((word) => haystack.includes(word));
  return hits.length >= Math.min(2, words.length);
}

function bodyFromCaption(caption: string, cta?: string) {
  const keyword = (cta || '').trim();
  const parts = caption
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const kept = parts.filter((part) => {
    if (/^(dm|comment|reply|manda|mándame|envia|envía)\b/i.test(part)) return false;
    if (keyword && new RegExp(`\\bDM\\s+${keyword}\\b`, 'i').test(part) && part.length < 200) {
      return false;
    }
    if (/\bDM\s+[A-Z]{2,12}\b/.test(part) && part.length < 200) return false;
    return true;
  });
  let text = (kept.join('\n\n') || caption).trim();
  text = text.replace(/\s*\bDM\s+[A-Z]{2,12}\b[^.!?\n]*/g, '').trim();
  return text || caption.trim();
}

function localLead(
  body: string,
  trade: string,
  area: string,
  language: 'en' | 'es'
) {
  if (!trade && !area) return body;
  const mentionsTrade = trade ? body.toLowerCase().includes(trade.toLowerCase()) : true;
  const mentionsArea = area ? body.toLowerCase().includes(area.toLowerCase()) : true;
  if (mentionsTrade && mentionsArea) return body;
  const lead =
    trade && area
      ? language === 'es'
        ? `${trade} en ${area}.`
        : `${trade} in ${area}.`
      : trade
        ? `${trade}.`
        : '';
  return lead ? `${lead}\n\n${body}`.trim() : body;
}

function extractTags(text: string) {
  return text.match(/#[\p{L}\p{N}_]+/gu) || [];
}

function normalizeTag(tag: string) {
  const trimmed = tag.trim();
  if (!trimmed) return '';
  const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  return /^#[\p{L}\p{N}_]+$/u.test(withHash) ? withHash : '';
}

function completeOnScreenPhrase(text: string, fallback: string): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  const backup = (fallback || '').replace(/[.!?…]+$/g, '').replace(/\s+/g, ' ').trim();
  const cut =
    !clean ||
    /\b(a|an|the|about|for|of|to|and|or|with|if)$/i.test(clean) ||
    /^(if|when)\b/i.test(clean) ||
    /\bthinking about\b/i.test(clean);
  const chosen = cut ? backup || clean : clean;
  if (chosen.length <= 42 && !/\b(a|an|the|about|for|of|to|and|or|with)$/i.test(chosen)) {
    return chosen;
  }
  const words = chosen.split(/\s+/).filter(Boolean);
  const kept: string[] = [];
  for (const word of words) {
    const next = [...kept, word].join(' ');
    if (next.length > 42) break;
    kept.push(word);
  }
  while (
    kept.length > 1 &&
    /^(a|an|the|about|for|of|to|and|or|with)$/i.test(kept[kept.length - 1])
  ) {
    kept.pop();
  }
  return kept.join(' ');
}

export function shapeTikTok(text: string, fallbackTags: string[]) {
  const tags = unique([
    ...extractTags(text),
    ...fallbackTags.map(normalizeTag).filter(Boolean),
  ]).slice(0, 5);
  let body = stripHashtags(text);
  let onScreen = '';
  const onMatch = body.match(/on-screen text:\s*([^\n]+)/i);
  if (onMatch) {
    onScreen = onMatch[1].trim();
    body = body.replace(/on-screen text:\s*[^\n]+/i, '').trim();
  }
  const chunks = body
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part, index, all) => {
      if (index !== 0 || all.length === 1) return true;
      const words = part.replace(/[.!?]/g, '').trim().split(/\s+/).filter(Boolean);
      return words.length > 2;
    });
  const sentence = (chunks.join(' ').split(/(?<=[.!?])\s+/)[0] || body).trim();
  let hook = sentence.replace(/\s+/g, ' ').trim();
  if (hook.length > 140) {
    hook = `${hook.slice(0, 137).replace(/\s+\S*$/, '').replace(/[,:;]+$/, '')}…`;
  }
  if (!onScreen) {
    onScreen = hook.replace(/[.!?…]+$/g, '').trim();
  }
  onScreen = completeOnScreenPhrase(onScreen, hook);
  if (!hook) return tags.join(' ');
  const lines = [hook, '', `On-screen text: ${onScreen}`];
  if (tags.length > 0) lines.push('', tags.join(' '));
  return lines.join('\n');
}

export function channelPostsToApi(posts: ChannelPosts): ChannelPostApi {
  return {
    google_business: posts.googleBusiness,
    nextdoor: posts.nextdoor,
    tiktok: posts.tiktok,
  };
}

export function normalizeChannelPosts(value: unknown): ChannelPosts | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const googleBusiness = cleanText(record.google_business ?? record.googleBusiness);
  const nextdoor = cleanText(record.nextdoor);
  const tiktok = cleanText(record.tiktok);
  if (!googleBusiness && !nextdoor && !tiktok) return null;
  return { googleBusiness, nextdoor, tiktok };
}

export function readChannelPosts(value: unknown): ChannelPosts | null {
  const posts = normalizeChannelPosts(value);
  if (!posts) return null;
  if (!posts.googleBusiness && !posts.nextdoor && !posts.tiktok) return null;
  return posts;
}

export function buildChannelPosts(input: ChannelPostContext): ChannelPosts {
  const caption = cleanText(input.caption);
  if (!caption) {
    return { googleBusiness: '', nextdoor: '', tiktok: '' };
  }

  const source = `${caption}\n${input.context || ''}`;
  const language = input.language || detectPostLanguage(source);
  const area = (input.area ?? extractArea(source)).trim();
  const trade = (input.tradeLabel || '').trim();
  const button = gbpButtonForCta(input.cta || '');
  const body = localLead(bodyFromCaption(caption, input.cta), trade, area, language);
  const closer = gbpCloser(button, language);

  const googleBusiness = limitChars(
    limitWords(`${body}\n\n${closer}`.trim(), GBP_MAX_WORDS),
    GBP_MAX_CHARS
  );

  const hello =
    language === 'es'
      ? area
        ? `Hola, vecinos de ${area}.`
        : 'Hola, vecinos.'
      : area
        ? `Hey neighbors around ${area}.`
        : 'Hey neighbors.';
  const invite =
    language === 'es'
      ? 'Si quieren ayuda con un trabajo así, mándenme un mensaje.'
      : 'If you want help with the same kind of work, send a message and I will reply.';
  const nextdoor = limitChars(`${hello}\n\n${body}\n\n${invite}`.trim(), NEXTDOOR_MAX_CHARS);

  const tiktok = shapeTikTok(bodyFromCaption(caption, input.cta), input.hashtags || []);

  return { googleBusiness, nextdoor, tiktok };
}

function prepareModelField(
  text: string,
  kind: 'gbp' | 'nextdoor' | 'tiktok',
  input: ChannelPostContext,
  source: string
) {
  const language = input.language || detectPostLanguage(`${input.caption}\n${input.context || ''}`);
  let next = polishOwnerText(dropUngroundedClaims(text, source));
  if (kind === 'tiktok') {
    return shapeTikTok(next, input.hashtags || []);
  }
  next = stripHashtags(next);
  next = next.replace(/\s*\bDM\s+[A-Z]{2,12}\b[^.!?\n]*/g, '').trim();
  if (kind === 'gbp') {
    const button = gbpButtonForCta(input.cta || '');
    if (next && !hasGbpButton(next, language)) {
      next = `${next}\n\n${gbpCloser(button, language)}`.trim();
    }
    next = limitChars(limitWords(next, GBP_MAX_WORDS), GBP_MAX_CHARS);
  } else {
    next = limitChars(next, NEXTDOOR_MAX_CHARS);
  }
  return next.trim();
}

function keepModelText(text: string, fallback: string, caption: string, kind: 'gbp' | 'nextdoor' | 'tiktok') {
  if (!text || !sharesCaptionFacts(text, caption)) return fallback;
  if (kind === 'gbp' || kind === 'nextdoor') {
    if (/#[\p{L}\p{N}_]/u.test(text)) return fallback;
    if (text.length < 40) return fallback;
  }
  if (kind === 'tiktok') {
    const tags = extractTags(text);
    const fallbackTags = extractTags(fallback);
    if (tags.length > 5) return fallback;
    if (tags.length < 3 && fallbackTags.length >= 3) return fallback;
    if (!stripHashtags(text)) return fallback;
  }
  return text;
}

export function finalizeChannelPosts(
  existing: unknown,
  input: ChannelPostContext
): ChannelPosts {
  const built = buildChannelPosts(input);
  const caption = cleanText(input.caption);
  if (!caption) {
    return { googleBusiness: '', nextdoor: '', tiktok: '' };
  }
  const model = normalizeChannelPosts(existing);
  if (!model) return built;
  const source = `${caption}\n${input.context || ''}\n${input.tradeLabel || ''}`;
  const prepared: ChannelPosts = {
    googleBusiness: prepareModelField(model.googleBusiness, 'gbp', input, source),
    nextdoor: prepareModelField(model.nextdoor, 'nextdoor', input, source),
    tiktok: prepareModelField(model.tiktok, 'tiktok', input, source),
  };
  return {
    googleBusiness: keepModelText(prepared.googleBusiness, built.googleBusiness, caption, 'gbp'),
    nextdoor: keepModelText(prepared.nextdoor, built.nextdoor, caption, 'nextdoor'),
    tiktok: keepModelText(prepared.tiktok, built.tiktok, caption, 'tiktok'),
  };
}
