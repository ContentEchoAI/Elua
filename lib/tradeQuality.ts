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
  for (const claim of unsupportedJobFactIssues(text, job)) {
    issues.push(claim + ' in DM reply');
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

function sourceHas(source: string, pattern: RegExp): boolean {
  return pattern.test(source);
}

// Job claims that must appear in the owner note or the plainly visible notes.
// General invitations and scoping questions are left alone.
const CLAIM_SAFE_WORDS = new Set([
  'we', 'our', 'you', 'your', 'the', 'and', 'for', 'with', 'this', 'that', 'from',
  'are', 'was', 'not', 'but', 'all', 'any', 'can', 'has', 'had', 'its', 'have',
  'will', 'just', 'like', 'want', 'need', 'look', 'help', 'send', 'message',
  'reply', 'call', 'book', 'learn', 'more', 'quote', 'inspect', 'order', 'info',
  'here', 'what', 'when', 'which', 'about', 'your', 'tell', 'give', 'same',
  'kind', 'work', 'job', 'post', 'photo', 'neighbors',
]);

function contentWords(text: string): string[] {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 3 && !CLAIM_SAFE_WORDS.has(word))
    .map((word) => word.slice(0, 4));
}

export function allowedFactLines(job: string, visible: string): string[] {
  const lines: string[] = [];
  const typed = (job || '').replace(/\s+/g, ' ').trim();
  if (typed && !isGenericUploadJob(typed)) {
    const sentences = typed.match(/[^.!?]+[.!?]*/g) || [typed];
    for (const sentence of sentences) {
      const clean = sentence.replace(/\s+/g, ' ').trim();
      if (clean) lines.push('Owner stated as true: ' + clean);
    }
  }
  const seen = (visible || '').replace(/\s+/g, ' ').trim();
  if (seen) lines.push('Plainly visible: ' + seen);
  return lines;
}

export function formatAllowedFacts(job: string, visible: string): string {
  const lines = allowedFactLines(job, visible);
  if (lines.length === 0) return 'No allowed facts yet. Describe only what is plainly visible.';
  return lines.map((line, index) => `${index + 1}. ${line}`).join('\n');
}

export function visibleFromBrief(visionBrief: string): string {
  const line = (visionBrief || '')
    .split('\n')
    .find((item) => item.startsWith('visible:'));
  return line ? line.replace(/^visible:\s*/, '').trim() : '';
}

export function claimsOutsideFacts(text: string, source: string): string[] {
  const visibleNotes = (source || '')
    .split('\n')
    .slice(1)
    .join(' ')
    .trim();
  if (!visibleNotes && !/plainly visible:|visible:/i.test(source || '')) {
    return [];
  }
  const allowed = new Set(contentWords(source));
  const issues: string[] = [];
  const sentences = (text || '').match(/[^.!?]+[.!?]*/g) || [text || ''];
  for (const sentence of sentences) {
    const novel = contentWords(sentence).filter((word) => !allowed.has(word));
    const longNovel = novel.filter((word) => word.length >= 6);
    if (longNovel.length >= 1 || novel.length >= 2) {
      issues.push('claim outside allowed facts: ' + novel.slice(0, 4).join(', '));
    }
  }
  return issues;
}

export function repairOnScreenText(text: string, fallback: string): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  const backup = (fallback || '').replace(/\s+/g, ' ').trim();
  const dangling =
    !clean ||
    /\b(a|an|the|about|for|of|to|and|or|with|if)$/i.test(clean) ||
    /^(if|when)\b/i.test(clean) ||
    /\bthinking about\b/i.test(clean);
  const chosen = dangling ? backup || clean : clean;
  if (!chosen) return '';
  if (chosen.length <= 42) return chosen.replace(/[.!?]+$/, '');
  const words = chosen.split(/\s+/);
  const kept: string[] = [];
  for (const word of words) {
    const next = [...kept, word].join(' ');
    if (next.length > 42) break;
    kept.push(word);
  }
  while (kept.length > 1 && /^(a|an|the|about|for|of|to|and|or|with)$/i.test(kept[kept.length - 1])) {
    kept.pop();
  }
  return kept.join(' ').replace(/[.!?]+$/, '');
}

export const SAFE_FOLLOW_UP =
  'Thanks for the reply. What is the main thing you want help with?';

export function unsupportedJobFactIssues(text: string, source: string): string[] {
  const issues: string[] = [];
  const claim = text || '';
  const facts = source || '';

  const checks: Array<{ issue: string; claim: RegExp; allowed: RegExp }> = [
    {
      issue: 'invented step',
      claim:
        /\b(?:checking|checked|inspecting|inspected|tightening|tightened|fastening|fastened|sealing|sealed)\b/i,
      allowed:
        /\b(?:checking|checked|inspecting|inspected|tightening|tightened|fastening|fastened|sealing|sealed|inspection)\b/i,
    },
    {
      issue: 'invented helper or customer',
      claim:
        /\b(?:helped another|another (?:roofer|contractor|crew|technician|plumber|electrician)|worked with another|(?:the )?(?:homeowner|customer|client) (?:wanted|asked|needed|hired))\b/i,
      allowed:
        /\b(?:helped another|another (?:roofer|contractor|crew|technician|plumber|electrician)|worked with another|homeowner|customer|client)\b/i,
    },
    {
      issue: 'invented cause',
      claim: /\b(?:because of|due to|caused by|hail damage|wind damage|storm damage)\b/i,
      allowed: /\b(?:because of|due to|caused by|hail|wind damage|storm damage|storm)\b/i,
    },
    {
      issue: 'invented timing',
      claim: /\b(?:this morning|yesterday|last night|last week|tonight|tomorrow morning|up here today|morning sun)\b/i,
      allowed: /\b(?:this morning|yesterday|last night|last week|tonight|tomorrow morning|up here today|morning sun)\b/i,
    },
    {
      issue: 'invented part or material',
      claim: /\b(?:fasteners?|seams?|flashing|pipe boots?)\b/i,
      allowed: /\b(?:fasteners?|seams?|standing[- ]seam|flashing|pipe boots?)\b/i,
    },
  ];

  for (const check of checks) {
    if (!check.claim.test(claim)) continue;
    if (sourceHas(facts, check.allowed)) continue;
    if (!issues.includes(check.issue)) issues.push(check.issue);
  }
  for (const issue of claimsOutsideFacts(text, source)) {
    if (!issues.includes(issue)) issues.push(issue);
  }
  return issues;
}

export function scrubUnsupportedJobFacts(text: string, source: string): string {
  const kept: string[] = [];
  for (const paragraph of (text || '').split(/\n+/)) {
    const sentences = paragraph.match(/[^.!?]+[.!?]*/g) || [paragraph];
    const remaining = sentences.filter(
      (sentence) => unsupportedJobFactIssues(sentence, source).length === 0
    );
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
    'The job notes and what is plainly visible in the photos are the only source of facts. Never invent a price, a city, years in business, a guarantee, a certification, a review, or a location.',
    'Every factual statement about this job must come from the owner note or from what is plainly visible. That includes steps performed, materials, who was helped, timing, location, cause, results, guarantees, credentials, and numbers. Do not treat an uncertain guess as a fact.',
    'Trade vocabulary is for wording only. Name a part, material, or step only when the note or the photo shows it. When little is known, write a simpler post. Do not pad.',
    'General advice or an invitation is fine when it reads as general and not as something done on this job. Keep a pain-led hook and a clear call to action.',
    'Use only the ALLOWED FACTS list. If the owner typed facts, lead with those facts. If few facts are known, describe the visible color, material, and type of work, then the hook and call to action. Do not go generic.',
    'Do not invent time of day, weather, a neighbor or customer, watching something happen, or a performance or finished status unless that fact is on the list.',
    'Vary the shape. Do not write problem sentence, then description sentence, then benefit sentence every time. Sometimes you are mid-job. Sometimes you point at one visible detail. Sometimes you ask a question and then tell them to DM.',
    'No tips, no maintenance advice. No promises. Do not use: elevate, transform your space, look no further, we take pride, proud of how, game changer, next level, drag down, without extra hassle.',
    'At most two emoji. Zero is fine. Do not describe the picture from the outside ("in this photo").',
    'Claim the work is finished only when the vision status is done or the note says it is done. If the status is in progress, say you are in the middle of it. If the photo is unclear or does not match the note, write an honest post from the note, like "On site today," and do not invent a finished result.',
    'Say we or I at least once. No warnings about what could go wrong later. Do not say looking sharp, grabs your attention, perfect, spotless, from every angle, I always like seeing, or always feels good.',
    'Do not end on a bare "Need a QUOTE?" or "Want a QUOTE?". Put the keyword in a full sentence, and close the quote mark.',
    'If the note says the photo may not show the cleaning, do not call the room tidy, organized, or clean.',
    'Return valid JSON only.',
  ].join(' ');

  const lines: string[] = [];
  lines.push('Trade: ' + input.tradeLabel);
  lines.push('Job the owner is posting about: ' + input.job);
  lines.push('ALLOWED FACTS. Every field, including Google Business, Nextdoor, TikTok, DM reply, follow-up, and on-screen text, must be built only from this list:');
  lines.push(input.allowedFacts || formatAllowedFacts(input.job, visibleFromBrief(input.visionBrief || '')));
  lines.push('If the owner typed facts, those lead the post. Do not drop a typed fact.');
  if (isGenericUploadJob(input.job)) {
    lines.push('That job line is only an instruction to make a post. Ignore it. Write from the photo.');
  }
  if (input.ownerContext.trim()) {
    lines.push('Owner details (background only, do not copy claims from it that the job does not support):');
    lines.push(input.ownerContext.trim());
  }
  if (input.visionBrief && input.visionBrief.trim()) {
    lines.push('Vision notes. Trust only the plainly visible lines. Do not treat uncertain guesses as facts:');
    lines.push(input.visionBrief.trim());
  } else if (input.hasPhotos) {
    lines.push('Photos are attached. In "visible", list only what you can point at, and say if the work looks done, in progress, or unclear.');
  } else {
    lines.push('No photo is attached. Leave "visible" as an empty string. Do not invent what a photo would show.');
  }
  lines.push('');
  lines.push('CAPTION rules:');
  lines.push('- First person. Active. 2 to 4 short sentences. Vary the shape. Do not use the same problem, description, benefit pattern every time.');
  lines.push('- Put a natural call to action in the caption using the keyword ' + (input.ctaKeyword || 'QUOTE') + '. A question there is fine.');
  lines.push('- No tips, no maintenance advice. No hashtags inside the caption. At most two emoji.');
  lines.push('- Use only facts in the job description' + (input.hasPhotos ? ' or plainly visible in the photos' : '') + '. Do NOT add prices, years, cities, certifications, reviews, or guarantees.');
  lines.push('- Do not invent steps, materials, who was helped, timing, cause, or results. If those are not in the note or plainly visible, leave them out.');
  lines.push('- No promises.');
  lines.push('');
  lines.push('DM REPLY rules:');
  lines.push('- This is the owner\'s first reply to a customer who messaged about this post. 1 or 2 short sentences, friendly, useful.');
  lines.push('- Ask one or two specific questions that help scope this kind of job (style: "' + input.dmExample + '"). Do not copy that example if the photo or the job already answers it. Ask the next thing you would actually need.');
  lines.push('- No promises, no prices, no discounts, no free anything, no availability or timing commitments.');
  lines.push('');
  lines.push('FOLLOW_UP rules: one short next message after the customer answers, asking for the one detail you still need. Same no-promises rules.');
  lines.push('');
  lines.push('Also write three paste-ready versions from the same ALLOWED FACTS list, including their openers. No new prices, reviews, guarantees, years, cities, steps, materials, customers, timing, causes, or finished status.');
  lines.push('- google_business: same voice, first person, no hashtags. Under 80 words. End with Call, Book, or Learn more. Do not say DM. Do not invent a city, a wet patch, or that the job is done unless that is on the list.');
  lines.push('- nextdoor: a local post using only the allowed facts. No hashtags. Invite a message. Do not invent a neighbor, a customer, "today", or that you watched the work happen.');
  lines.push('- tiktok: one short spoken line, then a line that starts with "On-screen text: " and is a complete phrase of 6 words or fewer, then 3 to 5 hashtags. Never cut on-screen text mid-phrase. No hashtag for a material the job does not mention.');
  lines.push('- follow_up: always include one short next question. If little is known, ask a general scoping question.');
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

export function buildVisionMessages(job: string): { system: string; user: string } {
  return {
    system:
      'You look at a job photo for a local service business. Return JSON only. No marketing.',
    user: [
      'Owner note: ' + job,
      'Put only what you can point at in visible: objects, people, materials, and conditions that are plainly in the photo.',
      'Put guesses in uncertain: inferred steps, who was helped, cause, timing, hidden damage, or what someone might be doing. Leave uncertain empty if you have no guess.',
      'Do not mix guesses into visible. A person on a roof is visible. "Checking seams and fasteners" is a guess unless you can plainly see that action.',
      'Mark the work done, in_progress, or unclear.',
      'completed_work is empty unless the note says the work is finished. A fixture that is simply there, a shiny car, a tidy room, or a full pool is not proof this business just finished the job. status is done only when the note says so, or the photo is an obvious finished result the note names.',
      'If the photo does not match the note, set matches_note to false and status to unclear. Do not invent a crowd, a line of cars, or that the room is the shop.',
      'Do not invent a price, a city, years, a guarantee, a certification, or a review.',
      'Return JSON: {"status": "done"|"in_progress"|"unclear", "visible": "...", "uncertain": "...", "matches_note": true|false, "completed_work": "...", "do_not_claim": "..."}',
    ].join('\n'),
  };
}

export function voiceIssues(caption: string, job: string): string[] {
  const issues: string[] = [];
  const sentences = caption.split(/[.!?]+/).map((part) => part.trim()).filter((part) => part.length > 12);
  if (sentences.length < 2) {
    issues.push('Too short. Write 2 to 4 short sentences from the visible job. Do not pad with details that are not in the note or the photo.');
  }
  if (!/\b(we|i|i'm|i’m|we're|we’re|my|our|us)\b/i.test(caption)) {
    issues.push('Say we or I at least once.');
  }
  if (
    /\b(all season|packed|looking sharp|catches the light|grabs your attention|from every angle|spotless|perfect|always like|always feels good|in the mix|classic touch)\b/i.test(
      caption
    ) ||
    /(?:^|[.!?]\s*)(?:need|want) a quote\??[.!]?\s*$/i.test(caption)
  ) {
    issues.push('Cut the stock closer. Do not end on "Need a QUOTE?" or "looking sharp." Write a full sentence that uses the keyword, with the quote mark closed.');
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
      'Check every field against the ALLOWED FACTS list: caption, dm_reply, follow_up, google_business, nextdoor, tiktok, and on_screen_text. Delete any claim that is not on that list, including channel openers. If the owner typed facts, keep those facts in the caption. When little is known, describe the visible color, material, and type of work. Keep the pain-led hook and the call to action. Keep follow_up. On-screen text must be a complete phrase.',
      'Voice: first person, we or I, active, short, like a busy local posting their own job. A neighbor should be proud to post it with no edits. Not passive. Not the same three-sentence formula every time. Cut slogan words such as transform, elevate, hassle, and game changer.',
      'Hook: the first line should make a neighbor stop. CTA: natural, and it uses the keyword.',
      'google_business must end in the same voice and include Call, Book, or Learn more in that last sentence. Do not add a second canned paragraph.',
      'If status is not done, delete any sentence that says installed, finished, cleaned, repaired, or wrapped up.',
      'If matches_note is no, start from the note, as in "On site today," and do not describe the photo as the finished job or as your shop.',
      'If the photo is unclear, keep the post honest and still worth reading. Do not invent a finished result. Do not call a tidy room, a shiny car, or an empty salon the finished job.',
      'The caption needs we or I, two to four sentences, and no warning about what could go wrong later. Cut looking sharp, grabs your attention, perfect, spotless, from every angle, I always like seeing, and always feels good.',
      'Do not end on "Need a QUOTE?" or "Want a QUOTE?". Vary the ask. Close the quote mark around the keyword.',
      'If the note says the photo may not show the cleaning, do not call the kitchen tidy, organized, or clean.',
    ].join(' '),
    user: [
      'Trade: ' + input.tradeLabel,
      'Note: ' + input.job,
      'Keyword: ' + input.ctaKeyword,
      input.visionBrief ? 'Vision:\n' + input.visionBrief : '',
      'ALLOWED FACTS:\n' + (input.allowedFacts || formatAllowedFacts(input.job, visibleFromBrief(input.visionBrief))),
      'Draft JSON:\n' + input.draft,
      'Return the revised JSON with the same keys: caption, dm_reply, follow_up, google_business, nextdoor, tiktok, on_screen_text. Check every one of those fields.',
    ].filter(Boolean).join('\n'),
  };
}
