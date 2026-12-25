// Shared caption polish for generated posts: natural CTAs, no stray keyword
// lines, no filler, Instagram vs Facebook formatting, and preview assembly.

const FILLER_SENTENCE =
  /\b(i like how|fits right in|fits in nicely|looks? (?:so )?nice|really ties|came out (?:so )?nice|turned out (?:so )?(?:nice|great|good)|happy with how|love how (?:this|it|the)|you can tell|needless to say|at the end of the day)\b/i;

const AWKWARD_CTA =
  /\b(?:want|need|looking for)\s+a\s+[A-Z]{3,12}\b|\b(?:want|need)\s+[A-Z]{3,12}\s+for\b/;

const STANDALONE_KEYWORD = /^[A-Z]{3,12}$/;

export function stripStandaloneCtaKeyword(text: string, keyword = ''): string {
  const key = keyword.trim();
  const keyRe = key ? new RegExp(`^${escapeRegExp(key)}$`, 'i') : STANDALONE_KEYWORD;
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line && !keyRe.test(line) && !STANDALONE_KEYWORD.test(line))
    .join('\n\n')
    .trim();
}

export function dropFillerSentences(text: string): string {
  const kept: string[] = [];
  for (const paragraph of text.split(/\n+/)) {
    const sentences = paragraph.match(/[^.!?]+[.!?]*/g) || [paragraph];
    const remaining = sentences
      .map((sentence) => sentence.trim())
      .filter((sentence) => sentence && !FILLER_SENTENCE.test(sentence));
    const joined = remaining.join(' ').replace(/\s+/g, ' ').trim();
    if (joined) kept.push(joined);
  }
  return kept.join('\n\n').trim();
}

export function hasAwkwardCtaKeyword(text: string, keyword: string): boolean {
  if (!keyword) return AWKWARD_CTA.test(text);
  const bare = new RegExp(`\\b(?:want|need|looking for)\\s+a\\s+${escapeRegExp(keyword)}\\b`, 'i');
  const mid = new RegExp(`\\b${escapeRegExp(keyword)}\\b`);
  if (bare.test(text)) return true;
  // All-caps keyword sitting in a sentence without quotes.
  const unquoted = new RegExp(
    `(^|[^"'“”])\\b${escapeRegExp(keyword)}\\b([^"'“”]|$)`
  );
  return mid.test(text) && unquoted.test(text) && !new RegExp(`["'“”]${escapeRegExp(keyword)}["'“”]`).test(text);
}

export function quotedKeyword(keyword: string): string {
  const key = (keyword || 'QUOTE').trim() || 'QUOTE';
  return `"${key}"`;
}

export function naturalCtaSentence(keyword: string, fallback = ''): string {
  const key = (keyword || 'QUOTE').trim() || 'QUOTE';
  if (fallback.trim()) return fallback.trim();
  if (key === 'BOOK') return `Comment or DM ${quotedKeyword(key)} to book.`;
  if (key === 'CALL') return `Comment or DM ${quotedKeyword(key)} and tell me what you need help with.`;
  if (key === 'INSPECT') return `Comment or DM ${quotedKeyword(key)} and tell me what is going on.`;
  if (key === 'ORDER') return `Comment or DM ${quotedKeyword(key)} and tell me what you need.`;
  return `Comment or DM ${quotedKeyword(key)} and tell me the job details.`;
}

export function rewriteAwkwardCta(caption: string, keyword: string, ctaSentence: string): string {
  const key = (keyword || '').trim();
  const natural = naturalCtaSentence(key, ctaSentence);
  const paragraphs = caption.split(/\n+/).map((part) => part.trim()).filter(Boolean);
  const kept: string[] = [];
  let replaced = false;
  for (const paragraph of paragraphs) {
    const sentences = paragraph.match(/[^.!?]+[.!?]*/g) || [paragraph];
    const remaining: string[] = [];
    for (const sentence of sentences) {
      const trimmed = sentence.trim();
      if (!trimmed) continue;
      if (STANDALONE_KEYWORD.test(trimmed) || (key && new RegExp(`^${escapeRegExp(key)}$`, 'i').test(trimmed))) {
        continue;
      }
      if (hasAwkwardCtaKeyword(trimmed, key) || AWKWARD_CTA.test(trimmed)) {
        if (!replaced) {
          remaining.push(natural);
          replaced = true;
        }
        continue;
      }
      remaining.push(trimmed);
    }
    if (remaining.length) kept.push(remaining.join(' ').replace(/\s+/g, ' ').trim());
  }
  let next = kept.join('\n\n').trim();
  if (!replaced && key && !captionHasQuotedOrNaturalCta(next, key, natural)) {
    next = `${next}\n\n${natural}`.trim();
  }
  return next;
}

function captionHasQuotedOrNaturalCta(caption: string, keyword: string, ctaSentence: string): boolean {
  const haystack = caption.toLowerCase();
  if (ctaSentence && haystack.includes(ctaSentence.toLowerCase().replace(/[.!?]+$/g, ''))) {
    return true;
  }
  if (new RegExp(`["'“”]${escapeRegExp(keyword)}["'“”]`, 'i').test(caption)) return true;
  if (new RegExp(`\\b(?:dm|comment|message)\\b[\\s\\S]{0,40}\\b${escapeRegExp(keyword)}\\b`, 'i').test(caption)) {
    return !hasAwkwardCtaKeyword(caption, keyword);
  }
  return false;
}

export function openingEchoesJob(caption: string, job: string): boolean {
  const first = firstSentence(caption);
  const note = normalizeCopy(job);
  const opening = normalizeCopy(first);
  if (!opening || !note) return false;
  if (opening === note) return true;
  if (note.startsWith(opening) && opening.split(' ').length >= 5) return true;
  if (opening.startsWith(note) && note.split(' ').length >= 5) return true;
  return false;
}

export function firstSentence(text: string): string {
  const match = text.trim().match(/^[^.!?\n]+[.!?]?/);
  return (match?.[0] || text).trim();
}

export function hookFromCaption(caption: string, fallback = ''): string {
  const sentence = firstSentence(stripStandaloneCtaKeyword(caption)).replace(/[.!?]+$/, '').trim();
  if (!sentence) return fallback;
  if (sentence.length <= 72) return sentence;
  return `${sentence.slice(0, 69).replace(/\s+\S*$/, '').trim()}…`;
}

export function polishGeneratedCaption(
  caption: string,
  options: { job?: string; keyword?: string; ctaSentence?: string } = {}
): string {
  const keyword = (options.keyword || '').trim();
  const ctaSentence = options.ctaSentence || naturalCtaSentence(keyword);
  let next = stripStandaloneCtaKeyword(caption, keyword);
  next = dropFillerSentences(next);
  next = rewriteAwkwardCta(next, keyword, ctaSentence);
  next = stripStandaloneCtaKeyword(next, keyword);
  if (options.job && openingEchoesJob(next, options.job)) {
    next = rewordEchoedOpening(next, options.job);
  }
  return next.replace(/\n{3,}/g, '\n\n').trim();
}

export function rewordEchoedOpening(caption: string, job: string): string {
  const first = firstSentence(caption);
  const rest = caption.slice(first.length).replace(/^[.!?]\s*/, '').trim();
  const inverted = invertOpening(first);
  if (normalizeCopy(inverted) !== normalizeCopy(first)) {
    return rest ? `${inverted}\n\n${rest}` : inverted;
  }
  const hook = hookFromJobFacts(job);
  if (hook && normalizeCopy(hook) !== normalizeCopy(job) && normalizeCopy(hook) !== normalizeCopy(first)) {
    const rewrittenFirst = /[.!?]$/.test(hook) ? hook : `${hook}.`;
    return rest ? `${rewrittenFirst}\n\n${rest}` : rewrittenFirst;
  }
  const fallback = `This one is ready to show. ${first}`.trim();
  return rest ? `${fallback}\n\n${rest}` : fallback;
}

export function hookFromJobFacts(job: string): string {
  const cleaned = job
    .replace(/\$\s?\d[\d,]*(?:\.\d{2})?/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\bfor a local [^.]+$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  const parts = cleaned
    .split(/,| and /i)
    .map((part) => part.replace(/[.!?]+$/, '').trim())
    .filter((part) => part.length > 2 && !/^(we|i|just|finished|photo|no people)$/i.test(part));
  if (parts.length >= 2) {
    const featured = parts.slice(0, 3).map((part, index) =>
      index === 0 ? part.charAt(0).toUpperCase() + part.slice(1) : part
    );
    if (featured.length === 2) return `${featured[0]} and ${featured[1]}`;
    return `${featured[0]}, ${featured[1]}, and ${featured[2]}`;
  }
  const sentence = cleaned.replace(/[.!?]+$/, '');
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

function invertOpening(sentence: string): string {
  const clean = sentence.replace(/[.!?]+$/, '').trim();
  const finished = clean.match(/^(.*?)\s+we just finished$/i);
  if (finished?.[1]) {
    const subject = finished[1].charAt(0).toUpperCase() + finished[1].slice(1);
    return `${subject}, finished and ready to show.`;
  }
  return `${clean.charAt(0).toUpperCase()}${clean.slice(1)}.`;
}

export function formatInstagramCaption(caption: string, hashtags: string[] = [], keyword = ''): string {
  const body = polishGeneratedCaption(caption, { keyword });
  const tags = hashtags.filter(Boolean).join(' ');
  return tags ? `${body}\n\n${tags}` : body;
}

export function formatFacebookCaption(
  caption: string,
  options: { tradeLabel?: string; keyword?: string; ctaSentence?: string; facebookCaption?: string } = {}
): string {
  if (options.facebookCaption?.trim()) {
    return polishGeneratedCaption(options.facebookCaption, {
      keyword: options.keyword,
      ctaSentence: options.ctaSentence,
    });
  }
  const keyword = (options.keyword || 'QUOTE').trim() || 'QUOTE';
  const cta = options.ctaSentence || naturalCtaSentence(keyword);
  const body = polishGeneratedCaption(caption, { keyword, ctaSentence: cta })
    .replace(new RegExp(escapeRegExp(cta), 'i'), '')
    .trim();
  const trade = (options.tradeLabel || 'this work').trim();
  const lead = body
    ? `${body}\n\nSharing this ${trade.toLowerCase()} job for anyone nearby who wants the same kind of work done right.`
    : `Here is a recent ${trade.toLowerCase()} job from our crew.`;
  const close = `If you want this at your place, ${cta.replace(/^Comment or DM/i, 'comment or message').replace(/^[A-Z]/, (ch) => ch.toLowerCase())}`;
  const assembled = `${lead}\n\n${close}`.replace(/\n{3,}/g, '\n\n').trim();
  if (normalizeCopy(assembled) === normalizeCopy(formatInstagramCaption(caption, [], keyword))) {
    return `${body}\n\nSend a message if you want this kind of work at your place.`.trim();
  }
  return assembled;
}

export function formatSocialCaption(caption: string, hashtags: string[] = [], keyword = ''): string {
  return formatInstagramCaption(caption, hashtags, keyword);
}

export function isBoilerplateJobNote(job: string): boolean {
  return /\bfor a local\b.+\b(business|salon|detailer|company|shop)\b/i.test(job);
}

function normalizeCopy(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
