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
      /\b(?:safer|safety|safe|healthier|healthy|protects?|protected|protecting|prevents?|prevented|preventing|stops?|stopped|helps? (?:to )?(?:stop|prevent|protect|keep|reduce|save|extend|improve|boost|lower)|extends?|longevity|long[- ]lasting|lasts?|durab\w+|efficien\w+|saves?|saving|boosts?|improves?|reduces?|curb appeal|home value|comfort\w*|comfy|cozy)\b/gi,
  },
  {
    label: 'hype word',
    pattern:
      /\b(?:best|perfect(?:ly)?|flawless(?:ly)?|stunning|gorgeous|beautiful(?:ly)?|amazing|incredible|top[- ]notch|top[- ]rated|premium|high[- ]quality|quality|expert\w*|professional\w*|trusted|reliable|spotless|pristine|immaculate|dream|luxury|luxurious|delight\w*|special|silky|juicy|crisp|sparkl\w+|shine|shiny|shimmer\w*|fresh)\b/gi,
  },
  {
    label: 'credential or promise',
    pattern:
      /\b(?:licensed|insured|certified|bonded|award[- ]winning|family[- ]owned|locally owned|guarantee\w*|warranty|free|same[- ]day|24\/7|emergency|no[- ]obligation|on[- ]time|on schedule|affordable|asap|limited time|satisf\w+|promise\w*|always|never)\b/gi,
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
  /^(?:your|you|take care|keep|make sure|ready|looking for|need|imagine|picture|did you know|tip)\b|\b(?:deserves?|picture yourself|imagine|treat yourself|you(?:'|’)ll love|will love|make sure|remember to|don(?:'|’)t forget|you should|you need to|we recommend|tips?)\b/i;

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
  if (text.length > 560) issues.push('caption is too long for Instagram');
  if (/\?/.test(text)) issues.push('caption asks a question instead of describing the job');
  if (CTA_IN_BODY.test(text)) issues.push('caption has its own call to action');
  if (/#\w/.test(text)) issues.push('hashtags inside the caption body');
  if (AD_OR_ADVICE.test(text)) issues.push('caption is ad copy or advice, not about the job done');
  const needed = Math.min(2, jobWordCount(job));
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
  const weak = isWeakPhotoJob(job) && /does not show|hard to tell|quick photo|too dark|too blurry/i.test(text);
  if (!weak) {
    const sentences = text.match(/[^.!?]+[.!?]*/g) || [text];
    for (const sentence of sentences) {
      const novel = novelDetails(sentence, job, mentions);
      if (novel.length >= 2) {
        issues.push(
          'sentence adds details that are not in the job (' + novel.join(', ') + '): ' + sentence.trim()
        );
      }
    }
  }
  return issues;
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
  'look no further',
  'nestled',
  'not just a',
  'it\'s not just',
  'whether you\'re',
  'at the end of the day',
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
  let out = dedupeRepeatedText(text).replace(EMOJI, '').replace(/[ \t]{2,}/g, ' ');
  out = out.replace(/\s*[—–]\s*/g, ', ');
  const kept: string[] = [];
  for (const paragraph of out.split(/\n+/)) {
    const sentences = paragraph.match(/[^.!?]+[.!?]*/g) || [paragraph];
    const remaining = sentences.filter((sentence) => bannedPhraseHits(sentence).length === 0);
    const joined = remaining.join('').replace(/\s+,/g, ',').trim();
    if (joined) kept.push(joined);
  }
  return kept.join('\n\n').trim();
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
  return /\b(quick photo|hard to tell|can(?:not|'t) tell|too dark|too blurry|blurry photo|not a great photo|does not show the work|doesn't show the work)\b/i.test(
    job
  );
}

export function factText(job: string, visible?: string): string {
  const notes = sanitizeVisibleNotes(visible || '');
  if (isGenericUploadJob(job)) return notes || job;
  if (!notes) return job;
  return `${job}\n${notes}`;
}

export type TradeWriterInput = {
  tradeLabel: string;
  voice: string;
  job: string;
  ownerContext: string;
  dmExample: string;
  hasPhotos: boolean;
  feedback?: string[];
  previous?: { caption?: string; dmReply?: string };
};

export function buildTradeWriterMessages(input: TradeWriterInput): { system: string; user: string } {
  const system = [
    'You write social posts for the owner of a local service business. The owner will paste this under their own name.',
    'Sound like a tradesperson texting a customer: short sentences, concrete nouns, no hype, no emoji, no em dashes.',
    'The job notes and the photos are the only source of facts. Never invent a price, a city, years in business, a guarantee, a certification, a review, or a result you cannot see.',
    'Banned phrases, even reworded: elevate, transform your space, look no further, we take pride, proud of how, game changer, next level, unlock, one-stop, state of the art, passionate about, don\'t miss out.',
    'Voice examples (copy the rhythm, never the trade or the facts):',
    'Landscaping caption: "Fresh dark mulch in the front beds, hedges cut level, lawn striped. The before side was grown over."',
    'Landscaping DM: "Thanks for the message. Is this the front, the back, or both?"',
    'Nail caption: "Short almond set, soft pink, thin chrome tip. One accent nail has a few gold flecks."',
    'Nail DM: "Thanks for reaching out. Do you want this length again, or shorter next time?"',
    'Roof caption: "Architectural shingles on this ranch. Straight courses and a new ridge cap."',
    'Roof DM: "Thanks for the message. Is this a repair, a replacement, or a leak you want looked at?"',
    'If the photo is dark, blurry, or does not show the work, say that in one plain sentence and do not invent the job.',
    'Return valid JSON only.',
  ].join(' ');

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
    lines.push('Photos of the finished work are attached.');
    lines.push('Look at the photo before you write. In "visible", name only what you can point at: material, color, what is finished, what is still messy, and the setting. 2 to 4 short sentences. If the work is unclear, write "The photo does not show the work clearly." Do not put marketing in visible.');
  } else {
    lines.push('No photo is attached. Leave "visible" as an empty string. Do not invent what a photo would show.');
  }
  lines.push('');
  lines.push('CAPTION rules:');
  lines.push('- 1 to 3 short sentences, about 80 to 320 characters, about THIS job. The first sentence is the hook: the most obvious finished detail, said like a text, not a question.');
  lines.push('- Use the owner\'s words from the job and concrete things from "visible". Do not add a sentence just to fill space.');
  lines.push('- Past tense. First person is fine ("we", "I"). No tips, no maintenance advice, no "your X deserves", no "imagine", no questions to the reader.');
  lines.push('- Use only facts in the job description' + (input.hasPhotos ? ' or the photos' : '') + '. Do NOT add materials, tools, brands, numbers, time spans, places, results, benefits, health or safety claims, durability claims, seasons, or customer feelings that were not given.');
  lines.push('- Do not use these words unless they are in the job or plainly visible: best, perfect, flawless, stunning, beautiful, professional, expert, premium, quality, fresh, safe, protect, durable, lasts, years, season, free, guarantee.');
  lines.push('- No call to action, no "DM", no "book", no hashtags, no emojis, no prices, no reviews, no placeholders, no banned phrases.');
  lines.push('');
  lines.push('DM REPLY rules:');
  lines.push('- This is the owner\'s first reply to a customer who messaged about this post. 1 or 2 short sentences, friendly, useful.');
  lines.push('- Ask one or two specific questions that help scope this kind of job (style: "' + input.dmExample + '"). Do not copy that example if the photo or the job already answers it. Ask the next thing you would actually need.');
  lines.push('- No promises, no prices, no discounts, no free anything, no availability or timing commitments.');
  lines.push('');
  lines.push('FOLLOW_UP rules: one short next message after the customer answers, asking for the one detail you still need. Same no-promises rules.');
  lines.push('');
  lines.push('Also write three paste-ready versions of this same post. They may only restate facts from the job' + (input.hasPhotos ? ' or the photos' : '') + '. No new results, prices, reviews, guarantees, or claims.');
  lines.push('- google_business: short Google Business Profile update. Plain text, no hashtags, no emoji. Under 80 words, and never over 300 words or 1,500 characters. Mention the trade and the city only if the job names them. Do not invent a city. End with one call to action that matches a Google button: Call, Book, or Learn more. Do not say DM.');
  lines.push('- nextdoor: a neighborly Nextdoor post. Conversational, like a neighbor, not a sales page, no hashtags. Mention the neighborhood or area only if the job names it. Invite neighbors to send a message.');
  lines.push('- tiktok: one short hook line, then a line that starts with "On-screen text: " and is 6 words or fewer a person could read on the video, then 3 to 5 hashtags that fit this job. No hashtag for a material the job does not mention.');
  lines.push('- Write every field in the same language as the job. A Spanish job stays in Spanish. An English job stays in English. Do not translate.');
  lines.push('');
  lines.push('How owners in this trade talk, and what customers ask about: ' + input.voice);
  if (input.feedback && input.feedback.length > 0) {
    lines.push('');
    lines.push('Your previous draft was rejected for these problems. Fix every one of them:');
    for (const item of input.feedback) lines.push('- ' + item);
    if (input.previous?.caption) lines.push('Previous caption: ' + input.previous.caption);
    if (input.previous?.dmReply) lines.push('Previous DM reply: ' + input.previous.dmReply);
  }
  lines.push('');
  lines.push('Return JSON: {"visible": "...", "caption": "...", "dm_reply": "...", "follow_up": "...", "google_business": "...", "nextdoor": "...", "tiktok": "...", "on_screen_text": "..."}');
  return { system, user: lines.join('\n') };
}
