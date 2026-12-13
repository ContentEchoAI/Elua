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
    pattern: /\b(?:clearion|clearly|clear (?:cake|bouquet|for|option|booking|next))\b/gi,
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
  for (const claim of ungroundedClaims(text, job)) {
    issues.push('invented detail: ' + claim);
  }
  const sentences = text.match(/[^.!?]+[.!?]*/g) || [text];
  for (const sentence of sentences) {
    const novel = novelDetails(sentence, job, mentions);
    if (novel.length >= 2) {
      issues.push(
        'sentence adds details that are not in the job (' + novel.join(', ') + '): ' + sentence.trim()
      );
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
  const system =
    'You write the caption and the first DM reply for one social post by the owner of a small service business. ' +
    'Write the way a busy owner talks: plain words, short sentences, no hype. Return valid JSON only.';
  const lines: string[] = [];
  lines.push('Trade: ' + input.tradeLabel);
  lines.push('Job the owner is posting about (this is the only source of facts): ' + input.job);
  if (input.ownerContext.trim()) {
    lines.push('Owner details (background only, do not copy claims from it that the job does not support):');
    lines.push(input.ownerContext.trim());
  }
  if (input.hasPhotos) {
    lines.push('Photos of the finished work are attached. You may describe what is clearly visible in them.');
  }
  lines.push('');
  lines.push('CAPTION rules:');
  lines.push('- 1 to 3 short sentences, 60 to 350 characters, about THIS exact job. The first sentence says what was done, in the owner\'s own words from the job. Add a second or third sentence ONLY if it restates another fact from the job. If the job is short, one sentence is enough. Never add a sentence to fill space.');
  lines.push('- You may end with one short owner-voice line that adds no facts, such as "Happy with how this one came out." or "Glad we got this one done." Skip it if the caption already sounds natural.');
  lines.push('- Open with a plain statement of the work, not a question. Past tense. First person is fine ("we", "I").');
  lines.push('- Do not describe how the work looks or feels beyond adjectives already in the job. No filler like "clean and precise", "tidy", "neat", "all around", "ready to go", or "the look you can get".');
  lines.push('- Use only facts in the job description' + (input.hasPhotos ? ' or the photos' : '') + '. Do NOT add materials, tools, brands, numbers, time spans, places, results, benefits, health or safety claims, durability claims, seasons, or customer feelings that were not given.');
  lines.push('- No tips, no maintenance advice, no "your X deserves", no "imagine", no questions to the reader.');
  lines.push('- Do not use these words unless they are in the job: best, perfect, flawless, stunning, beautiful, professional, expert, premium, quality, fresh, safe, protect, durable, lasts, years, season, free, guarantee.');
  lines.push('- No call to action, no "DM", no "book", no hashtags, no emojis, no prices, no reviews, no placeholders.');
  lines.push('');
  lines.push('DM REPLY rules:');
  lines.push('- This is the owner\'s first reply to a customer who messaged about this post. 1 or 2 short sentences, friendly.');
  lines.push('- Ask one or two specific questions that help scope this kind of job (style: "' + input.dmExample + '").');
  lines.push('- No promises, no prices, no discounts, no free anything, no availability or timing commitments.');
  lines.push('');
  lines.push('FOLLOW_UP rules: one short next message after the customer answers, asking for the one detail you still need. Same no-promises rules.');
  lines.push('');
  lines.push('Also write three paste-ready versions of this same post. They may only restate facts from the job' + (input.hasPhotos ? ' or the photos' : '') + '. No new results, prices, reviews, guarantees, or claims.');
  lines.push('- google_business: short Google Business Profile update. Plain text, no hashtags. Under 120 words, and never over 300 words or 1,500 characters. Mention the trade and the city only if the job names them. End with one call to action that matches a Google button: Call, Book, or Learn more. Do not say DM.');
  lines.push('- nextdoor: a neighborly Nextdoor post. Conversational, not salesy, no hashtags. Mention the neighborhood or area only if the job names it. Invite neighbors to send a message.');
  lines.push('- tiktok: one short hook line for a video or slideshow of this job, then 3 to 5 hashtags that fit the job.');
  lines.push('- Write every field in the same language as the job. A Spanish job stays in Spanish. An English job stays in English. Do not translate.');
  lines.push('');
  lines.push('Voice hint for this trade: ' + input.voice);
  if (input.feedback && input.feedback.length > 0) {
    lines.push('');
    lines.push('Your previous draft was rejected for these problems. Fix every one of them:');
    for (const item of input.feedback) lines.push('- ' + item);
    if (input.previous?.caption) lines.push('Previous caption: ' + input.previous.caption);
    if (input.previous?.dmReply) lines.push('Previous DM reply: ' + input.previous.dmReply);
  }
  lines.push('');
  lines.push('Return JSON: {"caption": "...", "dm_reply": "...", "follow_up": "...", "google_business": "...", "nextdoor": "...", "tiktok": "..."}');
  return { system, user: lines.join('\n') };
}
