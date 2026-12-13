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

export type TradeWriterInput = {
  tradeLabel: string;
  voice: string;
  job: string;
  ownerContext: string;
  dmExample: string;
  hasPhotos: boolean;
  examples?: string;
  feedback?: string[];
  previous?: { caption?: string; dmReply?: string };
};

export function buildTradeWriterMessages(input: TradeWriterInput): { system: string; user: string } {
  const system = [
    'You write the social post a local service owner will publish under their own name.',
    'Write like a sharp local marketer who used to swing a hammer: plain words, short sentences, no emoji, no em dashes, no slogan.',
    'The job notes and the photos are the only source of facts. Never invent a price, a city, years in business, a guarantee, a certification, a review, or a measurement you cannot see.',
    'A caption that only repeats the owner note is a failure. The first line has to stop a scroll: the customer problem or the result that is visible. Then say the concrete work. Then one plain sentence about why a customer cares (how the place looks from the curb, comfort, time, not wanting to deal with it), without a number, a promise, or a city.',
    'Do not say you replaced, installed, polished, cleaned, repaired, or serviced something unless the owner note uses that verb. If the photo still shows the problem, describe the problem. Cracked shingles are not a replacement. Dusty coils are not a cleaning. A glossy car on the road is not a polish you just did.',
    'If the note already describes a finished result, the hook is that result. Do not invent a before. Do not call the lawn overgrown, the paint dull, or the surface uneven unless the note says so. Do not write "in this shot" or "in this photo".',
    'The first sentence must name something you can point at in this photo. Do not open with a general sentence that uses the word can, such as "a lawn that is left too long can" or "when you want".',
    'If the note says the photo is hard to tell or does not show the work, the caption is one sentence: the photo does not show the work. Do not add a second sentence about a job you cannot see.',
    'Banned phrases, even reworded: elevate, transform your space, look no further, we take pride, proud of how, game changer, next level, unlock, one-stop, state of the art, passionate about, don\'t miss out, drag down.',
    'If the photo is dark, blurry, or does not show the work, say that in the first line and do not invent the job.',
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
  lines.push('- 3 short sentences, about 180 to 450 characters. Not a question. Not a restatement of the note.');
  lines.push('- Sentence 1 is the hook: the problem or the visible result, in words a customer would feel. Do not open by listing the tasks.');
  lines.push('- Sentence 2 is the concrete work, using the note and what is visible in the photo: materials, colors, what changed. No tips, no maintenance advice, no "your X deserves", no "imagine".');
  lines.push('- Sentence 3 is why it matters, said generically: curb appeal, comfort, time, or not having to think about it. Do not turn that into a measured claim.');
  lines.push('- Use only facts in the job description' + (input.hasPhotos ? ' or the photos' : '') + '. Do NOT add brands, prices, years, cities, certifications, reviews, guarantees, or customer quotes that were not given.');
  lines.push('- Do not use these words unless they are in the job or plainly visible: best, perfect, flawless, stunning, beautiful, professional, expert, premium, quality, fresh, durable, lasts, years, season, free, guarantee.');
  lines.push('- No call to action in the caption, no "DM", no "book", no hashtags, no emojis, no prices, no reviews, no placeholders, no banned phrases. The app adds the call to action.');
  lines.push('');
  lines.push('DM REPLY rules:');
  lines.push('- This is the owner\'s first reply to a customer who messaged about this post. 1 or 2 short sentences, friendly, useful.');
  lines.push('- Ask one or two specific questions that help scope this kind of job (style: "' + input.dmExample + '"). Do not copy that example if the photo or the job already answers it. Ask the next thing you would actually need.');
  lines.push('- No promises, no prices, no discounts, no free anything, no availability or timing commitments.');
  lines.push('');
  lines.push('FOLLOW_UP rules: one short next message after the customer answers, asking for the one detail you still need. Same no-promises rules.');
  lines.push('');
  lines.push('Also write three paste-ready versions. Same facts as the caption' + (input.hasPhotos ? ' and the photos' : '') + '. No new prices, reviews, guarantees, years, or cities. Do not invent a city.');
  lines.push('- google_business: a Google Business Profile update a customer would read on Maps. Plain text, no hashtags, no emoji. Under 80 words. Lead with the same hook, not the trade name alone. End with one call to action that matches a Google button: Call, Book, or Learn more. Do not say DM.');
  lines.push('- nextdoor: write like a neighbor posting work they just finished on the block. No hashtags, no slogan, no "Hey neighbors" if a plainer opening is better. Invite a message.');
  lines.push('- tiktok: the scroll-stopping line only, then a line that starts with "On-screen text: " and is 6 words or fewer, then 3 to 5 hashtags for this job. No hashtag for a material the job does not mention.');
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
  lines.push('Return JSON: {"visible": "...", "caption": "...", "dm_reply": "...", "follow_up": "...", "google_business": "...", "nextdoor": "...", "tiktok": "...", "on_screen_text": "..."}');
  return { system, user: lines.join('\n') };
}
