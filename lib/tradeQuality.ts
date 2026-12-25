import { openingEchoesJob } from './postCopy.ts';

const KEEP_REPEATS = new Set([
  'more', 'over', 'again', 'less', 'better', 'higher', 'louder', 'bigger',
  'on', 'by', 'after', 'day', 'time', 'side', 'step', 'round', 'out', 'up',
]);

// Collapses repeated adjacent words ("specific specific"), repeated short
// phrases, and "spots or spots" so a cleanup rule can never leave a stutter.
export function dedupeRepeatedText(text: string): string {
  let out = text;
  for (let pass = 0; pass < 4; pass += 1) {
    const before = out;
    out = out.replace(/\b([A-Za-z][A-Za-z'’-]*)(\s+)\1\b/gi, (m, word: string) =>
      KEEP_REPEATS.has(word.toLowerCase()) ? m : word
    );
    out = out.replace(
      /\b((?:[A-Za-z'’-]+\s+){1,3}[A-Za-z'’-]+)\s+\1\b/gi,
      (_m, phrase: string) => phrase
    );
    out = out.replace(
      /\b([A-Za-z][A-Za-z'’-]{2,})\s+(?:or|and)\s+\1\b/gi,
      (m, word: string) => (KEEP_REPEATS.has(word.toLowerCase()) ? m : word)
    );
    if (out === before) break;
  }
  return out;
}

export function hasRepeatedWords(text: string): boolean {
  return dedupeRepeatedText(text) !== text;
}

const STOP_WORDS = new Set([
  'about', 'after', 'before', 'with', 'from', 'this', 'that', 'there', 'their',
  'them', 'then', 'they', 'were', 'have', 'been', 'into', 'over', 'under',
  'your', 'what', 'when', 'which', 'while', 'would', 'could', 'should',
  'just', 'only', 'some', 'more', 'most', 'much', 'very', 'also', 'than',
  'work', 'job', 'today', 'finished', 'photo', 'photos', 'client', 'customer',
]);

function contentStems(text: string): Set<string> {
  const stems = new Set<string>();
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/);
  for (const word of words) {
    if (word.length < 4 || STOP_WORDS.has(word)) continue;
    stems.add(word.slice(0, 4));
  }
  return stems;
}

export function sharedWordCount(text: string, job: string): number {
  const jobStems = contentStems(job);
  const textStems = contentStems(text);
  let shared = 0;
  for (const stem of jobStems) {
    if (textStems.has(stem)) shared += 1;
  }
  return shared;
}

export function jobWordCount(job: string): number {
  return contentStems(job).size;
}

type ClaimRule = { label: string; pattern: RegExp };

const CLAIM_RULES: ClaimRule[] = [
  {
    label: 'time span',
    pattern:
      /\b(?:years?|decades?|all (?:season|year|winter|summer|spring|fall)|year[- ]round|every (?:day|week|month|year|season)|weekly|monthly|for months|long[- ]term)\b/gi,
  },
  {
    label: 'benefit or result',
    pattern:
      /\b(?:protects?|protected|protecting|prevents?|prevented|preventing|stops?|stopped|helps? (?:to )?(?:stop|prevent|protect|reduce|save|extend|boost|lower)|extends?|longevity|long[- ]lasting|lasts?|durab\w+|efficien\w+|saves?|saving|boosts?|reduces?|comfy|cozy)\b/gi,
  },
  {
    label: 'hype word',
    pattern:
      /\b(?:best|perfect(?:ly)?|flawless(?:ly)?|stunning|gorgeous|beautiful(?:ly)?|amazing|incredible|top[- ]notch|top[- ]rated|premium|high[- ]quality|quality|expert\w*|professional\w*|trusted|reliable|spotless|pristine|immaculate|dream|luxury|luxurious|delight\w*|special|silky|juicy|crisp|sparkl\w+|shine|shiny|shimmer\w*|fresh)\b/gi,
  },
  {
    label: 'credential or promise',
    pattern:
      /\b(?:licensed|insured|certified|bonded|award[- ]winning|family[- ]owned|locally owned|guarantee\w*|warranty|for free|same[- ]day|24\/7|emergency|no[- ]obligation|on[- ]time|on schedule|affordable|asap|limited time|satisf\w+|promise\w*|always|never)\b/gi,
  },
  {
    label: 'garbled word',
    pattern: /\b(?:clearion|clear (?:cake|bouquet|for|option|booking|next))\b/gi,
  },
  {
    label: 'number or amount',
    pattern:
      /\b(?:\d[\d,.]*|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|dozen|hundred|thousand|couple|half)\b/gi,
  },
];

function stemOf(word: string): string {
  return word
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/(?:ing|ed|es|ly|s)$/, '');
}

// Strong claims that the job description does not support. A claim is fine
// when the same word already appears in the job text.
export function ungroundedClaims(text: string, job: string): string[] {
  const jobLower = job.toLowerCase();
  const found: string[] = [];
  for (const rule of CLAIM_RULES) {
    const matches = text.match(rule.pattern) || [];
    for (const raw of matches) {
      const stem = stemOf(raw);
      if (stem.length >= 3 && jobLower.includes(stem)) continue;
      if (stem.length < 3 && jobLower.includes(raw.toLowerCase())) continue;
      const entry = raw.toLowerCase() + ' (' + rule.label + ')';
      if (!found.includes(entry)) found.push(entry);
    }
  }
  return found;
}

const CTA_IN_BODY =
  /\b(?:dm|comment|call (?:me|us)|text (?:me|us)|message (?:me|us)|link in bio|book (?:now|today|your|a|an|with)|order (?:now|today|your|yours)|get a quote|request a quote|reach out|contact (?:me|us))\b/i;
const AD_OR_ADVICE =
  /^(?:your|take care|keep|make sure|ready|looking for|need|imagine|picture|did you know|tip)\b|\b(?:deserves?|picture yourself|imagine|treat yourself|you(?:'|’)ll love|will love|make sure|remember to|don(?:'|’)t forget|you should|you need to|we recommend|tips?)\b/i;

const COMMON_STEMS = new Set([
  'this', 'that', 'with', 'from', 'were', 'have', 'been', 'them', 'they', 'what',
  'when', 'then', 'than', 'also', 'back', 'into', 'over', 'just', 'some', 'more',
  'most', 'each', 'made', 'make', 'came', 'come', 'done', 'does', 'goes', 'look',
  'turn', 'fini', 'wrap', 'toda', 'inst', 'repl', 'remo', 'comp', 'work', 'here',
  'ther', 'will', 'went', 'took', 'take', 'gave', 'give', 'plac',
]);

// Words in a sentence that the job description never used. Two or more in
// one sentence means the sentence is adding details instead of restating the job.
export function novelDetails(sentence: string, job: string, ignore: string[]): string[] {
  const jobStems = contentStems(job);
  const ignoreStems = contentStems(ignore.join(' '));
  const novel: string[] = [];
  const words = sentence.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/);
  for (const word of words) {
    if (word.length < 4 || STOP_WORDS.has(word)) continue;
    const stem = word.slice(0, 4);
    if (jobStems.has(stem) || ignoreStems.has(stem) || COMMON_STEMS.has(stem)) continue;
    if (!novel.includes(word)) novel.push(word);
  }
  return novel;
}

export function auditCaptionBodyText(
  body: string,
  job: string,
  mentions: string[]
): string[] {
  const issues: string[] = [];
  const text = body.trim();
  if (text.length < 40) issues.push('caption is too short');
  if (text.length > 700) issues.push('caption is too long for Instagram');
  if (/\?/.test(text)) issues.push('caption asks a question instead of describing the job');
  if (CTA_IN_BODY.test(text)) issues.push('caption has its own call to action');
  if (/#\w/.test(text)) issues.push('hashtags inside the caption body');
  if (AD_OR_ADVICE.test(text)) issues.push('caption is ad copy or advice, not about the job done');
  const needed = Math.min(1, jobWordCount(job));
  const lowered = text.toLowerCase();
  const mentionsTrade = mentions.some((phrase) => lowered.includes(phrase.toLowerCase()));
  if (sharedWordCount(text, job) < needed && !mentionsTrade) {
    issues.push('caption is not about this job');
  }
  if (sharedWordCount(text, job) < needed) {
    issues.push('caption does not use the details from the job');
  }
  if (hasRepeatedWords(text)) issues.push('repeated words');
  const banned = bannedPhraseHits(text);
  if (banned.length) issues.push('banned phrase: ' + banned[0]);
  if ((text.match(/[—–]/g) || []).length > 0) issues.push('em dash in caption');
  if (EMOJI.test(text)) issues.push('emoji in caption');
  EMOJI.lastIndex = 0;
  for (const claim of ungroundedClaims(text, job)) {
    issues.push('invented detail: ' + claim);
  }
  const ownerJob = job.split('\n')[0] || job;
  if (restatesNote(text, ownerJob)) {
    issues.push('caption restates the owner note instead of opening on the problem or the result');
  }
  const invented = inventedAction(text, ownerJob);
  if (invented) issues.push('invented action: ' + invented);
  if (isWeakPhotoJob(ownerJob)) {
    if (!/hard to (?:tell|see)|does not show|do not show|not sure|can(?:not|'t) tell/i.test(text)) {
      issues.push('weak photo caption invents the job');
    }
    const weakSentences = text.split(/[.!?]/).map((part) => part.trim()).filter((part) => part.length > 20);
    if (weakSentences.length > 2) issues.push('weak photo caption adds a job');
  }
  const hook = (text.split(/[.!?]/)[0] || '').trim();
  if (/^(?:a|an|when|if)\b/i.test(hook) && /\bcan\b/i.test(hook)) {
    issues.push('hook is a general can-sentence, not this photo');
  }
  const inventedBefore = inventedBeforeState(text, ownerJob);
  if (inventedBefore) issues.push('invented before: ' + inventedBefore);
  if (/\b(in this (?:shot|photo|image|picture)|this (?:shot|photo|image) shows)\b/i.test(text)) {
    issues.push('caption talks about the photo instead of the work');
  }
  if (/\b(to address|worked with|worked on|took care of)\b/i.test(text) && !/\b(address|worked with|worked on|took care of)\b/i.test(ownerJob)) {
    issues.push('invented repair');
  }
  return issues;
}

const BEFORE_STATES = ['overgrown', 'uneven', 'dull', 'leaking', 'lifeless', 'vulnerable', 'worn down', 'worn-down', 'worn out', 'worn-out'];

export function inventedBeforeState(caption: string, job: string): string {
  const captionLow = caption.toLowerCase();
  const jobLow = job.toLowerCase();
  for (const word of BEFORE_STATES) {
    if (captionLow.includes(word) && !jobLow.includes(word)) return word;
  }
  return '';
}

const INVENTED_VERBS = ['replaced', 'installed', 'polished', 'repaired', 'serviced', 'cleaned'];

export function inventedAction(caption: string, job: string): string {
  const captionLow = caption.toLowerCase();
  const jobLow = job.toLowerCase();
  for (const verb of INVENTED_VERBS) {
    if (!captionLow.includes(verb)) continue;
    if (verb === 'cleaned' && /\b(clean|wip|wash|sponge|vacuum|mop)\b/i.test(job)) continue;
    if (jobLow.includes(verb.slice(0, 5))) continue;
    return verb;
  }
  return '';
}

export function restatesNote(caption: string, job: string): boolean {
  const first = (caption.split(/[.!?]/)[0] || caption).trim();
  const normalize = (value: string) =>
    value.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const flatFirst = normalize(first);
  const flatJob = normalize(job);
  const flatLead = normalize((job.split(/[.!?]/)[0] || job).trim());
  if (flatFirst.length >= 24 && (flatJob.includes(flatFirst) || (flatLead.length >= 24 && flatFirst.includes(flatLead)))) {
    return true;
  }
  const meaningful = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 3 && !STOP_WORDS.has(word));
  const firstWords = meaningful(first);
  const jobWords = new Set(meaningful(job));
  if (firstWords.length < 4) return false;
  const hit = firstWords.filter((word) => {
    if (jobWords.has(word)) return true;
    if (word.endsWith('ed') && jobWords.has(word.slice(0, -2))) return true;
    if (word.endsWith('ing') && jobWords.has(word.slice(0, -3))) return true;
    return false;
  }).length;
  return hit / firstWords.length >= 0.85;
}

const DM_PROMISE =
  /\b(?:free|guarantee\w*|same[- ]day|asap|right away|immediately|as soon as|we(?:'|’)ll (?:have|get|send|be)|i(?:'|’)ll (?:have|get|send|be there)|\$\s?\d|discount|special|offer|limited)\b/i;

export function auditDmText(dm: string, job: string): string[] {
  const issues: string[] = [];
  const text = dm.trim();
  if (text.length < 25) issues.push('DM reply is too short');
  if (text.length > 300) issues.push('DM reply is too long');
  if (!/\?/.test(text)) issues.push('DM reply does not ask a question');
  if (DM_PROMISE.test(text)) issues.push('DM reply makes a promise or offer');
  if (/\[[^\]]{0,40}\]/.test(text)) issues.push('placeholder in DM reply');
  if (/#\w/.test(text)) issues.push('hashtags in DM reply');
  if (hasRepeatedWords(text)) issues.push('repeated words in DM reply');
  const banned = bannedPhraseHits(text);
  if (banned.length) issues.push('banned phrase in DM reply: ' + banned[0]);
  for (const claim of ungroundedClaims(text, job)) {
    issues.push('invented detail in DM reply: ' + claim);
  }
  return issues;
}

// Remove any call to action the model wrote so the exact line can be added once.
export function stripCtaLine(caption: string, ctaSentence: string, keyword: string): string {
  const normalize = (value: string) =>
    value.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const wanted = normalize(ctaSentence);
  const keywordPattern = new RegExp('\\bdm\\s+' + keyword + '\\b', 'i');
  const kept: string[] = [];
  for (const paragraph of caption.split(/\n+/)) {
    const sentences = paragraph.match(/[^.!?]+[.!?]*/g) || [paragraph];
    const remaining = sentences.filter((sentence) => {
      const flat = normalize(sentence);
      if (!flat) return false;
      if (wanted && flat.includes(wanted)) return false;
      if (keywordPattern.test(sentence)) return false;
      return true;
    });
    const joined = remaining.join('').trim();
    if (joined) kept.push(joined);
  }
  return kept.join('\n\n').trim();
}

const BANNED_PHRASES = [
  'elevate your',
  'elevate',
  'transform your space',
  'transform your',
  'look no further',
  'we take pride',
  'take pride',
  'proud of how',
  'game changer',
  'next level',
  'unlock your',
  'dive in',
  'in today\'s world',
  'your one-stop',
  'state of the art',
  'second to none',
  'testament to',
  'passionate about',
  'dedicated to providing',
  'commitment to excellence',
  'goes a long way',
  'worth every penny',
  'check this out',
  'don\'t miss out',
  'dont miss out',
  'how can i assist',
  'how can i help',
  'how can we assist',
  'how can we help',
  'drag down',
  'without extra effort',
  'without extra fuss',
  'look no further',
  'nestled',
  'not just a',
  'it\'s not just',
  'whether you\'re',
  'at the end of the day',
  'looking sharp',
  'always like seeing',
  'always feels good',
  'i always like',
  'i like how',
  'fits right in',
];

export function bannedPhraseHits(text: string): string[] {
  const lowered = text.toLowerCase();
  const hits: string[] = [];
  for (const phrase of BANNED_PHRASES) {
    if (lowered.includes(phrase) && !hits.includes(phrase)) hits.push(phrase);
  }
  return hits;
}

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu;

export function polishOwnerText(text: string): string {
  let emojiCount = 0;
  let out = dedupeRepeatedText(text).replace(EMOJI, (mark) => {
    emojiCount += 1;
    return emojiCount <= 2 ? mark : '';
  }).replace(/[ \t]{2,}/g, ' ');
  out = out.replace(/\s*[—–]\s*/g, ', ');
  const kept: string[] = [];
  for (const paragraph of out.split(/\n+/)) {
    const sentences = paragraph.match(/[^.!?]+[.!?]*/g) || [paragraph];
    const remaining = sentences.filter((sentence) => bannedPhraseHits(sentence).length === 0);
    const joined = remaining.join('').replace(/\s+,/g, ',').trim();
    if (joined) kept.push(joined);
  }
  return balanceKeywordMarks(kept.join('\n\n').trim());
}

export function balanceKeywordMarks(text: string): string {
  return text.replace(/'([A-Z]{3,12})(?!['A-Z])/g, "'$1'");
}

export function isStockCloser(sentence: string): boolean {
  const flat = sentence
    .toLowerCase()
    .replace(/[^a-z0-9' ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (/\b(looking sharp|always like seeing|always feels good|i always like)\b/.test(flat)) return true;
  return /^(?:need|want)(?: a)? quote(?: for your [a-z]+)?$/.test(flat);
}

const VISIBLE_DROP =
  /\b(?:guaranteed|guarantee|we promise|100\s*%|5[- ]stars?|five stars|licensed|insured|certified|bonded|\$\s?\d|\byears?\b|\bdecades?\b)\b/i;

export function sanitizeVisibleNotes(text: string): string {
  const cleaned = polishOwnerText(text);
  if (!cleaned) return '';
  const sentences = cleaned.match(/[^.!?]+[.!?]*/g) || [cleaned];
  const kept = sentences
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence && !VISIBLE_DROP.test(sentence));
  return kept.join(' ').replace(/\s+/g, ' ').trim().slice(0, 500);
}

export function isGenericUploadJob(job: string): boolean {
  return /create the best ready-to-post social media post/i.test(job);
}

export function isWeakPhotoJob(job: string): boolean {
    return /\b(quick photo|hard to tell|can(?:not|'t) tell|too dark|too blurry|blurry photo|not a great photo|not sure|does not show the work|doesn't show the work)\b/i.test(
    job
  );
}

export function factText(job: string, visible?: string): string {
  const notes = sanitizeVisibleNotes(visible || '');
  if (isGenericUploadJob(job)) return notes || job;
  if (!notes) return job;
  return `${job}\n${notes}`;
}

export function visibleFromBrief(visionBrief: string): string {
  const line = (visionBrief || '')
    .split('\n')
    .find((item) => item.startsWith('visible:'));
  return line ? line.replace(/^visible:\s*/, '').trim() : '';
}

export function formatAllowedFacts(job: string, visible: string): string {
  const lines: string[] = [];
  const typed = (job || '').replace(/\s+/g, ' ').trim();
  if (typed && !isGenericUploadJob(typed)) {
    const sentences = typed.match(/[^.!?]+[.!?]*/g) || [typed];
    for (const sentence of sentences) {
      const parts = sentence.split(/\s*[,;]\s*/);
      for (const part of parts) {
        const clean = part.replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim();
        if (clean) lines.push('Owner stated as true: ' + clean);
      }
    }
  }
  const seen = (visible || '').replace(/\s+/g, ' ').trim();
  if (seen) lines.push('Plainly visible: ' + seen);
  if (lines.length === 0) return 'No allowed facts yet. Describe only what is plainly visible.';
  return lines.map((line, index) => `${index + 1}. ${line}`).join('\n');
}

export function shortCtaOnScreen(keyword: string): string {
  const key = (keyword || 'QUOTE').trim() || 'QUOTE';
  return `DM ${key} about this job`;
}

export function completeOnScreenText(text: string, keyword: string): string {
  const clean = (text || '').replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 1 && words.length <= 7) return clean;
  return shortCtaOnScreen(keyword);
}

export type TradeWriterInput = {
  tradeLabel: string;
  voice: string;
  job: string;
  ownerContext: string;
  dmExample: string;
  hasPhotos: boolean;
  examples?: string;
  visionBrief?: string;
  allowedFacts?: string;
  ctaKeyword?: string;
  feedback?: string[];
  previous?: { caption?: string; dmReply?: string };
};

export function buildTradeWriterMessages(input: TradeWriterInput): { system: string; user: string } {
  const system = [
    'You are the owner posting your own job. First person, we or I. Active voice. Short punchy sentences. A little personality and local warmth.',
    'Never copy the owner job note as the opening sentence. Open with a scroll-stopping first line about the visible craftsmanship, the finished result, or why a homeowner would care, using only allowed facts.',
    'Cut flat filler such as "I like how the table fits right in." Every sentence should sound like a local contractor talking to homeowners.',
    'The job notes and the photos are the only source of facts. Never invent a price, a city, years in business, a guarantee, a certification, a review, or a location.',
    input.hasPhotos
      ? 'Vary the shape. Do not write problem sentence, then description sentence, then benefit sentence every time. Sometimes you brag about one detail. Sometimes you ask a question and then tell them to DM. Do not describe the job as mid-work unless the typed note or the photo clearly shows that.'
      : 'Vary the shape. Do not write problem sentence, then description sentence, then benefit sentence every time. Sometimes you are mid-job. Sometimes you brag about one detail. Sometimes you ask a question and then tell them to DM.',
    'No tips, no maintenance advice. No promises. Do not use: elevate, transform your space, look no further, we take pride, proud of how, game changer, next level, drag down, without extra hassle.',
    'At most two emoji. Zero is fine. Do not describe the picture from the outside ("in this photo").',
    input.hasPhotos
      ? 'Use the tense of the typed note when there is one. Past-tense wording such as painted or replaced means the work is finished. With no note, say work is under way only if the photo clearly shows it, such as an open trench, tools in use, or uncovered surfaces. Otherwise describe what is visible and do not claim a status. Do not say just finished, today, or a date unless the owner typed that.'
      : 'Claim the work is finished only when the vision status is done or the note says it is done. If the status is in progress, say you are in the middle of it. If the photo is unclear or does not match the note, write an honest post from the note, like "On site today," and do not invent a finished result.',
    input.hasPhotos
      ? 'Use only the ALLOWED FACTS list. Open the caption with the most interesting specific thing that is visible or typed, and name it. Every distinct fact the owner typed must appear in the caption, reworded naturally, with typos corrected. Use those facts in their natural order. Leave out private details such as phone numbers unless the owner clearly meant them for the post.'
      : '',
    'Say we or I at least once. No warnings about what could go wrong later. Do not say looking sharp, looks sharp, grabs your attention, perfect, spotless, from every angle, I always like seeing, or always feels good.',
    'Do not end on a bare "Need a QUOTE?" or "Want a QUOTE?". Never drop an all-caps keyword mid-sentence, such as "Want a QUOTE for your own backyard project?". Put the keyword in quotes inside a natural sentence, such as Comment or DM "QUOTE" and tell me about the job. Close the quote mark. Never leave the keyword alone on its own line.',
    'If the note says the photo may not show the cleaning, do not call the room tidy, organized, or clean.',
    'Return valid JSON only.',
  ].filter(Boolean).join(' ');

  const lines: string[] = [];
  lines.push('Trade: ' + input.tradeLabel);
  lines.push('Job the owner is posting about (this is the only source of facts, along with the photos): ' + input.job);
  if (isGenericUploadJob(input.job)) {
    lines.push('That job line is only an instruction to make a post. Ignore it. Write from the photo.');
  }
  if (input.ownerContext.trim()) {
    lines.push('Owner details (background only, do not copy claims from it that the job does not support):');
    lines.push(input.ownerContext.trim());
  }
  if (input.hasPhotos) {
    lines.push('ALLOWED FACTS. Every field, including Google Business, Nextdoor, TikTok, DM reply, follow-up, and on-screen text, must be built only from this list:');
    lines.push(input.allowedFacts || formatAllowedFacts(input.job, visibleFromBrief(input.visionBrief || '')));
    lines.push('Every Owner stated as true line must appear in the caption, reworded naturally. Google Business and Nextdoor must include the key completed work from those lines and the specific work visible in this photo.');
  }
  if (input.visionBrief && input.visionBrief.trim()) {
    lines.push(
      input.hasPhotos
        ? 'Vision notes. Trust only the plainly visible lines. Do not treat uncertain guesses as facts:'
        : 'Vision notes. Trust these over a guess:'
    );
    lines.push(input.visionBrief.trim());
  } else if (input.hasPhotos) {
    lines.push('Photos are attached. In "visible", list only what you can point at, and say if the work looks done, in progress, or unclear.');
  } else {
    lines.push('No photo is attached. Leave "visible" as an empty string. Do not invent what a photo would show.');
  }
  lines.push('');
  lines.push('CAPTION rules:');
  lines.push('- First person. Active. 2 to 4 short sentences. Vary the shape. Do not use the same problem, description, benefit pattern every time.');
  lines.push('- Put a natural call to action in the caption using the keyword ' + (input.ctaKeyword || 'QUOTE') + ' in quotes. Example: Comment or DM "' + (input.ctaKeyword || 'QUOTE') + '" and tell me the job details. Do not write Want a ' + (input.ctaKeyword || 'QUOTE') + '.');
  lines.push('- Do not paste the job note as the first sentence. Reword it. No filler observations.');
  lines.push('- No tips, no maintenance advice. No hashtags inside the caption. At most two emoji.');
  lines.push('- Hashtags, if you mention any later, must match this photo: no YardTransformation unless it is a before/after, no CurbAppeal on a backyard photo, no LandscapeMaintenance on a patio, paver, or hardscape install.');
  lines.push('- Use only facts in the job description' + (input.hasPhotos ? ' or the photos' : '') + '. Do NOT add prices, years, cities, certifications, reviews, or guarantees.');
  lines.push('- No promises.');
  lines.push('');
  lines.push('DM REPLY rules:');
  lines.push('- This is the owner\'s first reply to a customer who messaged about this post. 1 or 2 short sentences, friendly, useful.');
  lines.push('- Ask one or two specific questions that help scope this kind of job (style: "' + input.dmExample + '"). Do not copy that example if the photo or the job already answers it. Ask the next thing you would actually need.');
  lines.push('- No promises, no prices, no discounts, no free anything, no availability or timing commitments.');
  lines.push('');
  if (input.hasPhotos) {
    lines.push('FOLLOW_UP rules: required. Write one short next message after the customer answers, asking one useful question specific to this job. Invent nothing. Never leave follow_up empty. Same no-promises rules.');
  } else {
    lines.push('FOLLOW_UP rules: one short next message after the customer answers, asking for the one detail you still need. Same no-promises rules.');
  }
  lines.push('');
  lines.push('Also write three paste-ready versions. Same facts as the caption' + (input.hasPhotos ? ' and the ALLOWED FACTS list' : '') + '. No new prices, reviews, guarantees, years, or cities. Do not invent a city.');
  if (input.hasPhotos) {
    lines.push('- google_business: same voice, first person, no hashtags. Under 80 words. Name the specific work visible in this photo, such as white gutters and downspouts, not only the trade name. Include the key completed work the owner typed. End with one clear call to action: Call, Book, or Learn more. Do not say DM. Do not repeat the caption word for word. Do not invent a city. Use the same status tense as the caption.');
    lines.push('- nextdoor: a local post that names the specific work visible in this photo and the key completed work the owner typed. End with one clear call to action. No hashtags. Invite a message. Do not say DM. Do not open with "Hey neighbors". Do not invent a neighbor, a customer, or a city. Do not repeat the caption word for word. Use the same status tense as the caption.');
    lines.push('- tiktok: one short spoken line, then a line that starts with "On-screen text: " and is a complete phrase of 3 to 7 words, then 3 to 5 hashtags. No hashtag for a material the job does not mention. Use the same status tense as the caption.');
    lines.push('- facebook_caption: a warmer local-neighbor version of the same facts. No hashtags. Clear call to action. Do not copy the Instagram caption word for word.');
  } else {
    lines.push('- google_business: same voice, first person, no hashtags. Under 80 words. End with Call, Book, or Learn more. Do not say DM. Do not invent a city.');
    lines.push('- nextdoor: talk like you live on the block. No hashtags. Invite a message. Do not invent a city.');
    lines.push('- tiktok: one short spoken line, then a line that starts with "On-screen text: " and is 6 words or fewer, then 3 to 5 hashtags. No hashtag for a material the job does not mention.');
    lines.push('- facebook_caption: a warmer local-neighbor version of the same facts. No hashtags. Clear call to action. Do not copy the Instagram caption word for word.');
  }
  lines.push('- Write every field in the same language as the job. A Spanish job stays in Spanish. An English job stays in English. Do not translate.');
  lines.push('');
  lines.push('How owners in this trade talk, and what customers ask about: ' + input.voice);
  if (input.examples && input.examples.trim()) {
    lines.push('');
    lines.push(input.examples.trim());
  }
  if (input.feedback && input.feedback.length > 0) {
    lines.push('');
    lines.push('Your previous draft was rejected for these problems. Fix every one of them:');
    for (const item of input.feedback) lines.push('- ' + item);
    if (input.previous?.caption) lines.push('Previous caption: ' + input.previous.caption);
    if (input.previous?.dmReply) lines.push('Previous DM reply: ' + input.previous.dmReply);
  }
  lines.push('');
  lines.push(
    input.hasPhotos
      ? 'Return JSON with every key filled, including a non-empty follow_up: {"visible": "...", "caption": "...", "facebook_caption": "...", "dm_reply": "...", "follow_up": "...", "google_business": "...", "nextdoor": "...", "tiktok": "...", "on_screen_text": "..."}'
      : 'Return JSON: {"visible": "...", "caption": "...", "facebook_caption": "...", "dm_reply": "...", "follow_up": "...", "google_business": "...", "nextdoor": "...", "tiktok": "...", "on_screen_text": "..."}'
  );
  return { system, user: lines.join('\n') };
}

export function buildVisionMessages(job: string): { system: string; user: string } {
  return {
    system:
      'You look at a job photo for a local service business. Return JSON only. No marketing.',
    user: [
      'Owner note: ' + job,
      'Put only what you can point at in visible: objects, people, materials, colors, and conditions that are plainly in the photo.',
      'Put guesses in uncertain: inferred steps, who was helped, cause, timing, hidden damage, or what someone might be doing. Leave uncertain empty if you have no guess.',
      'Do not mix guesses into visible. Mark the work done, in_progress, or unclear.',
      'Use the tense of the owner note when there is one. Past-tense wording such as painted or replaced means done. With no note, status is in_progress only if the photo clearly shows work under way, such as an open trench, tools in use, or uncovered surfaces. A finished-looking deck, pergola, painted wall, or installed gutter is not in progress. If the photo does not clearly show work under way, use unclear rather than in_progress. Do not treat a tidy finished result as proof of a date.',
      'completed_work is empty unless the note says the work is finished or uses past-tense wording for that work. A fixture that is simply there, a shiny car, a tidy room, or a full pool is not proof this business just finished the job.',
      'If the photo does not match the note, set matches_note to false and status to unclear. Do not invent a crowd, a line of cars, or that the room is the shop.',
      'Do not invent a price, a city, years, a guarantee, a certification, or a review.',
      'Return JSON: {"status": "done"|"in_progress"|"unclear", "visible": "...", "uncertain": "...", "matches_note": true|false, "completed_work": "...", "do_not_claim": "..."}',
    ].join('\n'),
  };
}

export function voiceIssues(caption: string, job: string): string[] {
  const issues: string[] = [];
  const sentences = caption.split(/[.!?]+/).map((part) => part.trim()).filter((part) => part.length > 12);
  if (sentences.length < 3) issues.push('Too short. Write 3 or 4 short sentences with one concrete detail.');
  if (!/\b(we|i|i'm|i’m|we're|we’re|my|our|us)\b/i.test(caption)) {
    issues.push('Say we or I at least once.');
  }
  if (
    /\b(all season|packed|looking sharp|catches the light|grabs your attention|from every angle|spotless|perfect|always like|always feels good|in the mix|classic touch|i like how|fits right in)\b/i.test(
      caption
    ) ||
    /(?:^|[.!?]\s*)(?:need|want) a quote\??[.!]?\s*$/i.test(caption) ||
    /\bwant a [A-Z]{3,12}\b/.test(caption)
  ) {
    issues.push('Cut the stock closer. Do not end on "Need a QUOTE?" or "looking sharp." Write a full sentence that uses the keyword, with the quote mark closed.');
  }
  if (openingEchoesJob(caption, job)) {
    issues.push('Do not open by pasting the job note. Write a new first line from the visible work.');
  }
  if (/'[A-Z]{3,12}(?!')/.test(caption)) {
    issues.push('Close the quote mark around the keyword.');
  }
  if (
    isWeakPhotoJob(job) &&
    !/\b(on site|can(?:not|'t)|hard to|not sure|no\b|isn(?:'|’)t|is not|don(?:'|’)t see)\b/i.test(caption)
  ) {
    issues.push(
      'The note says this photo may not show the work. Start with "On site today." Do not invent a full garage, a finished clean, or a result.'
    );
  }
  return issues;
}

export function buildCritiqueMessages(input: {
  tradeLabel: string;
  job: string;
  visionBrief: string;
  allowedFacts?: string;
  ctaKeyword: string;
  draft: string;
}): { system: string; user: string } {
  return {
    system: [
      'You are the owner rereading a post before you publish it. Revise it. Return JSON only.',
      'Accuracy: no price, years in business, guarantee, review, certification, or city that the note did not give. Do not claim finished work the vision status does not support.',
      input.allowedFacts
        ? 'This is your only factual pass. Check every field against the ALLOWED FACTS list: caption, dm_reply, follow_up, google_business, nextdoor, tiktok, and on_screen_text. Correct invented claims. Do not add facts. Keep the caption opening on the most interesting specific visible or typed thing, and name it. Every owner-stated fact must appear in the caption, reworded naturally with typos corrected. Use the tense of the typed note when there is one. With no note, say work is under way only if the photo clearly shows it. Otherwise describe what is visible and do not claim a status. Do not say just finished or a date unless the owner typed that. Apply that status rule to caption, Google Business, Nextdoor, and TikTok. Google Business and Nextdoor must name the specific work visible in this photo and the key completed work, and each must end with one clear call to action, with no DM and no "Hey neighbors". follow_up is required, must be non-empty, and must ask one useful question about this job. Never drop follow_up. on_screen_text must be a complete phrase of 3 to 7 words.'
        : '',
      'Voice: first person, we or I, active, short, like a busy local posting their own job. A neighbor should be proud to post it with no edits. Not passive. Not the same three-sentence formula every time. Cut slogan words such as transform, elevate, hassle, and game changer.',
      'Hook: the first line should make a neighbor stop. Never paste the job note as that first line. Cut filler such as "I like how the table fits right in." CTA: natural, keyword in quotes, never an all-caps keyword mid-sentence like Want a QUOTE. Instagram caption and facebook_caption must not be the same string. Hashtags must match the photo: no YardTransformation unless before/after, no CurbAppeal on a backyard, no LandscapeMaintenance on a patio or hardscape install.',
      'google_business must end in the same voice and include Call, Book, or Learn more in that last sentence. Do not add a second canned paragraph.',
      'If status is not done, delete any sentence that says installed, finished, cleaned, repaired, or wrapped up.',
      input.allowedFacts
        ? 'If matches_note is no, start from the note and do not describe the photo as the finished job or as your shop.'
        : 'If matches_note is no, start from the note, as in "On site today," and do not describe the photo as the finished job or as your shop.',
      'If the photo is unclear, keep the post honest and still worth reading. Do not invent a finished result. Do not call a tidy room, a shiny car, or an empty salon the finished job.',
      'The caption needs we or I, two to four sentences, and no warning about what could go wrong later. Cut looking sharp, looks sharp, grabs your attention, perfect, spotless, from every angle, I always like seeing, and always feels good.',
      'Do not end on "Need a QUOTE?" or "Want a QUOTE?". Never write Want a QUOTE for. Vary the ask. Close the quote mark around the keyword. Never leave QUOTE alone on its own line.',
      'If the note says the photo may not show the cleaning, do not call the kitchen tidy, organized, or clean.',
    ].filter(Boolean).join(' '),
    user: [
      'Trade: ' + input.tradeLabel,
      'Note: ' + input.job,
      'Keyword: ' + input.ctaKeyword,
      input.allowedFacts ? 'ALLOWED FACTS:\n' + input.allowedFacts : '',
      input.visionBrief ? 'Vision:\n' + input.visionBrief : '',
      'Draft JSON:\n' + input.draft,
      input.allowedFacts
        ? 'Return the revised JSON with every key filled, including a non-empty follow_up: caption, facebook_caption, dm_reply, follow_up, google_business, nextdoor, tiktok, on_screen_text.'
        : 'Return the revised JSON with the same keys: caption, facebook_caption, dm_reply, follow_up, google_business, nextdoor, tiktok, on_screen_text.',
    ].filter(Boolean).join('\n'),
  };
}
