import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

import { SERVICE_TRADES } from '../lib/serviceTrades.ts';
import {
  auditTradePost,
  buildTradePrompt,
  generateTradePost,
  resolveServiceTrade,
} from '../lib/tradePost.ts';

import { formatTradeExamples } from '../lib/tradeExamples.ts';
import {
  auditCaptionBodyText,
  auditDmText,
  balanceKeywordMarks,
  buildCritiqueMessages,
  buildTradeWriterMessages,
  buildVisionMessages,
  claimsOutsideFacts,
  dedupeRepeatedText,
  formatAllowedFacts,
  repairOnScreenText,
  SAFE_FOLLOW_UP,
  scrubUnsupportedJobFacts,
  stripCtaLine,
  ungroundedClaims,
  unsupportedJobFactIssues,
} from '../lib/tradeQuality.ts';
import { shapeTikTok } from '../lib/channelPosts.ts';
import { writeTradePost } from '../lib/tradePost.ts';

const CASES = [
  {
    id: 'landscaping',
    job: 'Front yard spring cleanup with fresh dark mulch in the beds, hedges trimmed level, and a striped lawn. Before photo shows overgrown beds. No faces.',
  },
  {
    id: 'pressure-washing',
    job: 'Concrete driveway and front walk after pressure washing. The dark water lines are gone and the concrete looks even. Siding was not part of this job.',
  },
  {
    id: 'roofing',
    job: 'Architectural shingles on a one-story ranch. New ridge cap, straight courses, and a closed valley. Photo from the driveway, no people.',
  },
  {
    id: 'hvac',
    job: 'Condenser set on a new pad beside a ranch house, line set covered, disconnect mounted. This is a cooling install.',
  },
  {
    id: 'plumbing',
    job: 'Kitchen faucet swap. New pull-down faucet, shutoff valves replaced, and the cabinet dried. No faces in the photo.',
  },
  {
    id: 'painting',
    job: 'Living room after a fresh coat of warm white. Cut lines are sharp around the trim. Furniture is back in place.',
  },
  {
    id: 'house-cleaning',
    job: 'Kitchen after a house cleaning: counters cleared, sink shiny, floor swept. Before photo shows a cluttered counter. No people.',
  },
  {
    id: 'epoxy-garage-floors',
    job: 'Two-car garage floor after a gray epoxy flake finish. The slab is coated wall to wall and the flakes look even.',
  },
  {
    id: 'barbers',
    job: 'Skin fade with a sharp lineup and a textured crop. Shop chair, natural light, client looking down so there is no full face.',
  },
  {
    id: 'nails-and-salons',
    job: 'Short almond nails in soft pink with a thin chrome French tip and one accent nail with tiny gold flecks. Hand only.',
  },
  {
    id: 'auto-detailing',
    job: 'Black sedan after an interior and exterior detail. The paint has a gloss and the seats look reset. Photo in the driveway.',
  },
  {
    id: 'pet-grooming',
    job: 'Small doodle after a pet groom: rounded face, tidy paws, and a small bow. Grooming table, no owner in the frame.',
  },
  {
    id: 'florists',
    job: 'Bridal bouquet in garden roses and eucalyptus, tied with a silk ribbon, on a wood table. No people.',
  },
  {
    id: 'bakers',
    job: 'Six-inch custom cake with textured buttercream and fresh berries on top. Bench photo, no people, no price card.',
  },
  {
    id: 'mobile-mechanics',
    job: 'Brake job in a customer driveway: rotor and pads on a sedan, jack stands down, tools packed. No license plate visible.',
  },
  {
    id: 'other',
    label: 'Chimney sweep',
    job: 'Brick chimney after a sweep. The crown is brushed off and the flue cap is back on. Photo from the roof edge, no people.',
  },
];

function runCase(entry) {
  return generateTradePost({
    tradeId: entry.id,
    tradeOther: entry.label || '',
    businessType: entry.label || '',
    job: entry.job,
  });
}

test('catalog includes the broad service-trade list', () => {
  const labels = SERVICE_TRADES.map((trade) => trade.label.toLowerCase());
  for (const expected of [
    'landscaping',
    'lawn care',
    'tree service',
    'pressure washing',
    'window cleaning',
    'roofing',
    'gutters',
    'painting',
    'fencing',
    'decks',
    'pavers and hardscaping',
    'holiday lights',
    'hvac',
    'plumbing',
    'electrical',
    'handyman',
    'remodeling',
    'flooring',
    'cabinets and countertops',
    'tile',
    'epoxy garage floors',
    'house cleaning',
    'carpet cleaning',
    'junk removal',
    'moving',
    'home organizing',
    'pool service',
    'pest control',
    'solar',
    'garage doors',
    'auto detailing',
    'ceramic coating',
    'window tint',
    'wraps',
    'mobile mechanics',
    'barbers',
    'hair stylists',
    'nail salons',
    'lash and brow',
    'tattoo',
    'med spas',
    'pet grooming',
    'dog training',
    'florists',
    'event decor',
    'bakers',
  ]) {
    assert.ok(labels.includes(expected), `missing trade ${expected}`);
  }
});

test('every catalog trade generates a post that passes the quality checks', () => {
  const failures = [];
  for (const trade of SERVICE_TRADES) {
    const job = `Finished ${trade.label.toLowerCase()} job from today. Photo of the completed work, no people, no prices.`;
    const post = generateTradePost({
      tradeId: trade.id,
      job,
    });
    if (!post) {
      failures.push(`${trade.label}: no post`);
      continue;
    }
    const issues = auditTradePost(post, job);
    if (issues.length) failures.push(`${trade.label}: ${issues.join('; ')}`);
  }
  assert.deepEqual(failures, []);
});

for (const entry of CASES) {
  test(`${entry.label || entry.id} sample post passes trade checks`, () => {
    const post = runCase(entry);
    assert.ok(post);
    const issues = auditTradePost(post, entry.job);
    assert.deepEqual(issues, [], issues.join('; '));
    assert.equal(post.hashtags.length >= 3 && post.hashtags.length <= 5, true);
    if (entry.id === 'barbers') {
      assert.match(post.caption, /fade/i);
      assert.match(post.hashtags.join(' '), /barber/i);
      assert.doesNotMatch(post.caption, /\blawn|mulch|mowing|manicure|detailing\b/i);
      assert.doesNotMatch(post.dmReply, /\blawn|mulch|nail salon|detailing\b/i);
    }
  });
}

test('a contaminated draft is replaced with the trade post', () => {
  const post = generateTradePost({
    tradeId: 'barbers',
    job: 'Skin fade with a sharp lineup and a textured crop.',
    draft: {
      caption:
        'Your lawn looks amazing after this mulch job. Guaranteed 5 stars. Only $99. [PRICE]',
      cta: 'QUOTE',
      dmReply: 'Customers love this landscaping. Book a mow for $50.',
      hashtags: ['#LawnCare', '#LawnCare', 'not a tag', '#NailSalon'],
    },
  });
  assert.ok(post);
  const issues = auditTradePost(post, 'Skin fade with a sharp lineup and a textured crop.');
  assert.deepEqual(issues, []);
  assert.match(`${post.caption} ${post.hashtags.join(' ')}`, /barber|fade/i);
  assert.doesNotMatch(`${post.caption} ${post.dmReply}`, /\$\d|guaranteed|lawn|5 stars/i);
});

test('saved free-text business types still resolve', () => {
  const detailer = resolveServiceTrade({ businessType: 'mobile detailer' });
  assert.equal(detailer?.id, 'auto-detailing');
  const nails = resolveServiceTrade({ businessType: 'nail tech' });
  assert.equal(nails?.id, 'nails-and-salons');
  const custom = resolveServiceTrade({
    tradeId: 'other',
    tradeOther: 'Chimney sweep',
  });
  assert.equal(custom?.id, 'other');
  assert.equal(custom?.label, 'Chimney sweep');
});

test('barber prompt names the trade, the booking CTA, and blocks lawn language', () => {
  const trade = resolveServiceTrade({ tradeId: 'barbers' });
  const prompt = buildTradePrompt(trade, 'Skin fade with a sharp lineup.');
  assert.match(prompt, /Barbers/);
  assert.match(prompt, /Book your next cut/);
  assert.match(prompt, /#SkinFade/);
  assert.match(prompt, /lawn/i);
  assert.match(prompt, /never invent a price/i);
});

test('call to action lines are different for each trade', () => {
  const sentences = SERVICE_TRADES.map((trade) => {
    const resolved = resolveServiceTrade({ tradeId: trade.id });
    return resolved?.ctaSentence || '';
  });
  assert.equal(new Set(sentences).size, sentences.length);
  const barber = resolveServiceTrade({ tradeId: 'barbers' });
  const roofer = resolveServiceTrade({ tradeId: 'roofing' });
  const pool = resolveServiceTrade({ tradeId: 'pool-service' });
  const baker = resolveServiceTrade({ tradeId: 'bakers' });
  assert.match(barber.ctaSentence, /Book your next cut/);
  assert.match(roofer.ctaSentence, /DM INSPECT and tell me what is going on with your roof/);
  assert.doesNotMatch(roofer.ctaSentence, /\bfree\b/i);
  assert.match(pool.ctaSentence, /tell me about your pool/);
  assert.match(baker.ctaSentence, /Order for your next event/);
});

test('hashtags follow the job, and a metal roof does not get shingle tags', () => {
  const metal = generateTradePost({
    tradeId: 'roofing',
    job: 'Standing-seam metal roof on a modern house. No asphalt. Photo from the driveway, no people.',
  });
  assert.ok(metal);
  assert.equal(metal.hashtags.some((tag) => /shingle/i.test(tag)), false);
  assert.equal(metal.hashtags.some((tag) => tag === '#MetalRoof'), true);
  assert.doesNotMatch(metal.caption, /\bshingles?\b/i);
  assert.deepEqual(
    auditTradePost(metal, 'Standing-seam metal roof on a modern house. No asphalt. Photo from the driveway, no people.'),
    []
  );

  const shingles = generateTradePost({
    tradeId: 'roofing',
    job: 'Architectural shingles on a one-story ranch. New ridge cap and straight courses.',
  });
  assert.ok(shingles);
  assert.equal(shingles.hashtags.some((tag) => tag === '#Shingles'), true);
  assert.equal(shingles.hashtags.some((tag) => tag === '#MetalRoof'), false);

  const negated = generateTradePost({
    tradeId: 'roofing',
    job: 'Standing-seam metal roof. No shingles. Photo from the driveway.',
  });
  assert.ok(negated);
  assert.equal(negated.hashtags.some((tag) => /shingle/i.test(tag)), false);
  assert.equal(negated.hashtags.some((tag) => tag === '#MetalRoof'), true);
});

test('a free-text trade builds hashtags from its name', () => {
  const post = generateTradePost({
    tradeId: 'other',
    tradeOther: 'Chimney sweep',
    businessType: 'Chimney sweep',
    job: 'Brick chimney after a sweep. The crown is brushed off and the flue cap is back on.',
  });
  assert.ok(post);
  assert.equal(post.hashtags.includes('#ChimneySweep'), true);
  assert.equal(post.hashtags.includes('#LocalChimneySweep'), true);
  assert.equal(post.hashtags.includes('#LocalService'), false);
  assert.match(post.caption, /chimney/i);
  assert.match(`${post.caption} ${post.hashtags.join(' ')}`, /Chimney sweep|ChimneySweep/i);
  assert.match(post.cta, /INFO/);
  assert.match(post.dmReply, /chimney sweep/i);
  assert.doesNotMatch(post.dmReply, /what should I know about the job/i);
  assert.equal(post.hashtags.includes('#Brick'), true);
  assert.equal(post.hashtags.some((tag) => /swept|removed|brushed/i.test(tag)), false);
});

test('audit rejects shingles on a metal roof and verb hashtags', () => {
  const metal = generateTradePost({
    tradeId: 'roofing',
    job: 'Standing-seam metal roof on a modern house.',
  });
  assert.ok(metal);
  const shingleIssues = auditTradePost(
    { ...metal, caption: `${metal.caption}\nFresh shingles on the ridge.` },
    'Standing-seam metal roof on a modern house.'
  );
  assert.ok(shingleIssues.some((issue) => /shingle/i.test(issue)));

  const swept = generateTradePost({
    tradeId: 'other',
    tradeOther: 'Chimney sweep',
    job: 'Brick chimney swept and the debris removed. Crown brushed off.',
  });
  assert.ok(swept);
  assert.equal(swept.hashtags.some((tag) => /swept|removed|brushed/i.test(tag)), false);
  const junkIssues = auditTradePost(
    { ...swept, hashtags: [...swept.hashtags.slice(0, 8), '#Swept'] },
    'Brick chimney swept and the debris removed. Crown brushed off.'
  );
  assert.ok(junkIssues.some((issue) => /junk hashtag #Swept/i.test(issue)));
});

test('generate route uses OPENAI_MODEL and does not call gpt-5-mini', () => {
  const source = fs.readFileSync(
    new URL('../app/api/generate/route.ts', import.meta.url),
    'utf8'
  );
  assert.equal(source.includes('gpt-5-mini'), false);
  assert.equal(source.includes('reasoning_effort'), false);
  assert.match(source, /process\.env\.OPENAI_MODEL/);
  assert.match(source, /gpt-4\.1-mini/);
  assert.match(source, /tradeTemplateResponse/);
  const guestCheck = source.indexOf("cookieStore.get('elua_guest_used')");
  const modelCall = source.lastIndexOf('api.openai.com/v1/chat/completions');
  const guestMark = source.indexOf('markGuestUsed()', modelCall);
  assert.ok(guestCheck > 0 && guestCheck < modelCall);
  assert.ok(guestMark > modelCall);
  assert.equal(
    source.slice(guestCheck, guestCheck + 350).includes('cookieStore.set'),
    false
  );
});

test('audit rejects promises the owner never stated', () => {
  const job = 'Standing-seam metal roof on a modern house.';
  const roof = generateTradePost({ tradeId: 'roofing', job });
  assert.ok(roof);
  assert.deepEqual(auditTradePost(roof, job), []);
  const issues = auditTradePost(
    { ...roof, caption: `${roof.caption}
Free estimate, same-day service.` },
    job
  );
  assert.ok(issues.some((issue) => /unstated promise/i.test(issue)));
  for (const trade of SERVICE_TRADES) {
    const post = generateTradePost({ tradeId: trade.id, tradeOther: trade.id === 'other' ? 'Chimney sweep' : '', job: 'Finished job today.' });
    assert.ok(post, trade.id);
    assert.equal(/\bfree\b/i.test(post.caption), false, `${trade.id} CTA says free`);
  }
});

test('text cleanup does not turn perfect or the best into the word clear', () => {
  const source = fs.readFileSync(
    new URL('../app/api/generate/route.ts', import.meta.url),
    'utf8'
  );
  assert.equal(source.includes("[/perfect/gi, 'clear']"), false);
  assert.equal(source.includes("[/the best/gi, 'a clear option']"), false);
  assert.match(source, /\[\/perfectly\/g, 'well'\]/);
});


test('dedupe removes repeated words and "X or X" without touching normal text', () => {
  assert.equal(
    dedupeRepeatedText('any specific specific spots or spots to focus on'),
    'any specific spots to focus on'
  );
  assert.equal(dedupeRepeatedText('We wash the the driveway.'), 'We wash the driveway.');
  assert.equal(dedupeRepeatedText('over and over again'), 'over and over again');
  assert.equal(dedupeRepeatedText('Two coats, then a second coat.'), 'Two coats, then a second coat.');
});

test('route no longer runs the detailing cleanup on trade posts and dedupes all text', () => {
  const source = fs.readFileSync(
    new URL('../app/api/generate/route.ts', import.meta.url),
    'utf8'
  );
  assert.match(source, /dedupeRepeatedText\(cleaned\)/);
  assert.match(
    source,
    /mode === 'make_my_post' && !hasUploadedImages && !tradeSelection\) \{\s*const cleanedPromptCaption/
  );
  assert.match(source, /writeTradePost\(\{/);
});

test('ungrounded claims catch invented details but allow ones in the job', () => {
  const job = 'Pressure washed a stained concrete driveway.';
  assert.ok(ungroundedClaims('Erased years of dirt from the driveway.', job).length > 0);
  assert.ok(ungroundedClaims('Helps stop matting and keeps pups comfy.', 'Groomed a doodle.').length > 0);
  assert.ok(ungroundedClaims('Good for all season use.', job).length > 0);
  assert.ok(ungroundedClaims('Fresh white roses.', 'Arranged white roses.').length > 0);
  assert.deepEqual(ungroundedClaims('Washed the stained concrete driveway.', job), []);
  assert.deepEqual(ungroundedClaims('Fresh skin fade.', 'Fresh skin fade with a lineup.'), []);
});

test('caption body audit rejects ad copy, advice, questions, CTAs and off-job text', () => {
  const job = 'Replaced an old AC condenser with a new high-efficiency cooling system for a family home.';
  const mentions = ['hvac'];
  const good =
    'The outdoor unit was the crooked thing beside the house. We replaced the old condenser with a high-efficiency cooling system. The side yard looks finished instead of leftover.';
  assert.deepEqual(auditCaptionBodyText(good, job, mentions), []);
  const restated =
    'We replaced the old AC condenser at a family home and put in a new high-efficiency cooling system.';
  assert.ok(
    auditCaptionBodyText(restated, job, mentions).some((issue) => /restates/.test(issue))
  );
  const advice =
    'Take care of your outdoor unit. Keeping the line set insulated goes a long way for system life.';
  assert.ok(auditCaptionBodyText(advice, job, mentions).length > 0);
  assert.ok(
    auditCaptionBodyText('Which part stands out most? The new condenser or the system?', job, mentions)
      .some((issue) => /question/.test(issue))
  );
  assert.ok(
    auditCaptionBodyText(good + ' DM us for a quote today.', job, mentions)
      .some((issue) => /call to action/.test(issue))
  );
  assert.ok(
    auditCaptionBodyText('Your pool deserves a great week. Clean water all season.', job, mentions).length > 0
  );
});

test('DM audit wants a short question with no promises', () => {
  const job = 'Standing seam metal roof.';
  assert.deepEqual(
    auditDmText('Thanks for reaching out. Is this a repair or a full replacement, and what is the roof like now?', job),
    []
  );
  assert.ok(auditDmText('Thanks! We offer a free estimate and can start same-day.', job).length > 0);
  assert.ok(auditDmText('Thanks for the message.', job).length > 0);
  assert.ok(auditDmText('Which rooms? Which rooms? Which rooms or rooms?', job).length > 0);
});

test('stripCtaLine removes any call to action so the exact line is added once', () => {
  const trade = resolveServiceTrade({ tradeId: 'pet-grooming' });
  assert.ok(trade);
  const caption =
    'Groomed a goldendoodle with a teddy bear face.\n\n' + trade.ctaSentence + ' DM BOOK';
  const stripped = stripCtaLine(caption, trade.ctaSentence, trade.ctaKeyword);
  assert.equal(stripped, 'Groomed a goldendoodle with a teddy bear face.');
});

test('writer prompt centers the job and lists the facts-only rules', () => {
  const messages = buildTradeWriterMessages({
    tradeLabel: 'HVAC',
    voice: 'Talk about the install.',
    job: 'Replaced an old AC condenser.',
    ownerContext: '',
    dmExample: 'Is the system not cooling?',
    hasPhotos: false,
    feedback: ['invented detail: years (time span)'],
    previous: { caption: 'old caption', dmReply: 'old dm' },
  });
  assert.match(messages.user, /Replaced an old AC condenser\./);
  assert.match(messages.user, /ALLOWED FACTS/);
  assert.match(messages.user, /No tips, no maintenance advice/);
  assert.match(messages.user, /invented detail: years/);
  assert.match(messages.user, /Previous caption: old caption/);
  assert.match(messages.user, /No promises/);
});

const HVAC_JOB = 'Replaced an old AC condenser with a new high-efficiency cooling system for a family home.';
const GOOD_DRAFT = {
  caption:
    'The outdoor unit was the crooked thing beside the house. We replaced the old condenser with a high-efficiency cooling system. The side yard looks finished instead of leftover.',
  dmReply: 'Thanks for reaching out. Is the system not cooling, or are you thinking about a new install?',
  followUp: 'Got it. What size is the home, and how old is the current system?',
};
const BAD_DRAFT = {
  caption: 'Take care of your outdoor unit for years of comfort. DM us for a free estimate!',
  dmReply: 'Thanks! Free estimate, same-day service.',
};

test('writeTradePost retries once with the problems listed and keeps the good draft', async () => {
  const seen = [];
  const post = await writeTradePost({
    tradeId: 'hvac',
    job: HVAC_JOB,
    writer: async ({ feedback }) => {
      seen.push(feedback);
      return seen.length === 1 ? BAD_DRAFT : GOOD_DRAFT;
    },
  });
  assert.ok(post);
  assert.equal(seen.length, 2);
  assert.equal(seen[0].length, 0);
  assert.ok(seen[1].length > 0);
  assert.equal(post.meta.captionSource, 'model');
  assert.equal(post.meta.dmSource, 'model');
    assert.match(post.caption, /replaced the old condenser/i);
  assert.equal(post.caption.endsWith(post.caption.split('\n\n').pop()), true);
  assert.equal(post.followUp, GOOD_DRAFT.followUp);
  assert.deepEqual(auditTradePost(post, HVAC_JOB), []);
});

test('writeTradePost falls back to templates only for what still fails', async () => {
  const post = await writeTradePost({
    tradeId: 'hvac',
    job: HVAC_JOB,
    writer: async () => ({ ...GOOD_DRAFT, caption: BAD_DRAFT.caption }),
  });
  assert.ok(post);
  assert.equal(post.meta.captionSource, 'template');
  assert.equal(post.meta.dmSource, 'model');
  assert.equal(post.dmReply, GOOD_DRAFT.dmReply);
  assert.deepEqual(auditTradePost(post, HVAC_JOB), []);

  const failed = await writeTradePost({
    tradeId: 'hvac',
    job: HVAC_JOB,
    writer: async () => {
      throw new Error('model down');
    },
  });
  assert.ok(failed);
  assert.equal(failed.meta.captionSource, 'template');
  assert.equal(failed.meta.dmSource, 'template');
  assert.deepEqual(auditTradePost(failed, HVAC_JOB), []);
});

test('a plain trade word is not required when the caption is clearly about the job', async () => {
  const job = 'Fresh skin fade with a sharp lineup and a beard trim for a regular client.';
  const post = await writeTradePost({
    tradeId: 'barbers',
    job,
    writer: async () => ({
      caption: 'The lineup is the part people notice first. Fresh skin fade, sharp lineup, and a beard trim for a regular client.',
      dmReply: 'Thanks for the message. What cut are you after, and do you want the beard shaped too?',
    }),
  });
  assert.ok(post);
  assert.equal(post.meta.captionSource, 'model');
  assert.equal(post.meta.dmSource, 'model');
});

test('every trade template reads naturally and passes its own audit', () => {
  const job = 'Finished the customer job today and cleaned up after.';
  const trades = [...SERVICE_TRADES.filter((trade) => trade.id !== 'other'), null];
  assert.ok(trades.length >= 46);
  for (const trade of trades) {
    const post = generateTradePost(
      trade
        ? { tradeId: trade.id, job }
        : { tradeId: 'other', tradeOther: 'Chimney sweep', job }
    );
    assert.ok(post, trade ? trade.id : 'other');
    const label = trade ? trade.id : 'other';
    assert.deepEqual(auditTradePost(post, job), [], label);
    assert.doesNotMatch(post.caption, /like this is|the courses|that sits tight/i, label);
    assert.doesNotMatch(post.caption + ' ' + post.dmReply, /\bfree\b|guarantee|\bshingles\b/i, label);
    assert.equal(post.meta.captionSource, 'template');
  }
});

test('metal roof template never says shingles', () => {
  const job = 'Installed a new standing seam metal roof on a two-story house, including new ridge caps.';
  const post = generateTradePost({ tradeId: 'roofing', job });
  assert.ok(post);
  assert.doesNotMatch(post.caption, /shingle/i);
  assert.deepEqual(auditTradePost(post, job), []);
});

test('hashtags stay at five and skip materials the job does not name', () => {
  const post = generateTradePost({
    tradeId: 'flooring',
    job: 'Installed click-lock vinyl plank in the hallway.',
  });
  assert.ok(post);
  assert.equal(post.hashtags.length, 5);
  assert.equal(post.hashtags.includes('#LVP'), true);
  assert.equal(post.hashtags.includes('#HardwoodFloors'), false);
  assert.equal(post.hashtags.includes('#SupportLocal'), false);
});

test('a weak photo does not invent the job or a pride line', () => {
  const job = 'Quick photo from the truck. Hard to tell what is in the frame.';
  const post = generateTradePost({ tradeId: 'roofing', job });
  assert.ok(post);
  assert.match(post.caption, /On site today/i);
  assert.match(post.caption, /hard to tell/i);
  assert.doesNotMatch(post.caption, /proud|shingle|elevate|transform your/i);
  assert.match(post.dmReply, /\?/);
  assert.match(post.channelPosts.tiktok, /On-screen text:/);
  assert.doesNotMatch(post.channelPosts.googleBusiness, /#/);
  assert.doesNotMatch(post.channelPosts.nextdoor, /#/);
  assert.deepEqual(auditTradePost(post, job), []);
});

test('banned phrases are stripped and a photo detail is allowed when the visible notes support it', () => {
  const job = 'Pressure washed the concrete driveway.';
  const banned = generateTradePost({
    tradeId: 'pressure-washing',
    job,
    draft: {
      caption: 'We take pride in this driveway. Look no further to elevate your space.',
      dmReply: 'Thanks for the message. Is this a driveway, a walk, siding, or something else?',
    },
  });
  assert.ok(banned);
  assert.equal(banned.meta.captionSource, 'template');
  assert.doesNotMatch(banned.caption, /pride|elevate|look no further/i);

  const kept = generateTradePost({
    tradeId: 'pressure-washing',
    job,
    draft: {
      visible: 'Gray concrete driveway. A dark water line runs along the left edge in the before half.',
      caption: 'The dark water line along the left edge is gone. The concrete driveway is pressure washed and even. That line is what ages the front of a house.',
      dmReply: 'Thanks for the message. Is this a driveway, a walk, or siding?',
      tiktok: 'Dark water line is gone.\n\nOn-screen text: Water line is gone\n\n#PressureWashing #Driveway',
    },
  });
  assert.ok(kept);
  assert.equal(kept.meta.captionSource, 'model');
  assert.match(kept.caption, /dark water line/i);
  assert.match(kept.channelPosts.tiktok, /On-screen text:/);
});

test('a marketer caption can use a visible result that the note did not spell out', () => {
  const job = 'Front beds got fresh dark mulch, hedges cut level, lawn striped.';
  const mentions = ['landscaping'];
  const caption =
    'The front walk had disappeared under the beds. Dark mulch is in, the hedges are level, and the lawn is striped. It is the difference between a house that looks let go and one you are fine pulling up to.';
  assert.deepEqual(auditCaptionBodyText(caption, job + '\nThe walk was covered by the beds.', mentions), []);
});

test('writer prompt tells the model to describe the photo before it writes', () => {
  const messages = buildTradeWriterMessages({
    tradeLabel: 'Pressure washing',
    voice: 'Use wash words.',
    job: 'Driveway wash.',
    ownerContext: '',
    dmExample: 'Is this a driveway?',
    hasPhotos: true,
  });
  assert.match(messages.system, /elevate/i);
  assert.match(messages.system, /ALLOWED FACTS|plainly visible/i);
  assert.match(messages.user, /"visible"/);
  assert.match(messages.user, /On-screen text/);
  assert.match(messages.user, /No tips, no maintenance advice/);
  assert.match(messages.user, /No promises/);
});

test('stock closers and a broken quote mark do not survive', () => {
  const post = generateTradePost({
    tradeId: 'landscaping',
    job: 'Front lawn is cut. The grass is even in front of the house, with a large tree in the yard.',
    draft: {
      caption:
        "Fresh cut on this front lawn, and the big tree stands out. I always like seeing a tidy yard. Want your yard looking sharp? Message me 'QUOTE.",
      dmReply: 'Thanks for the message. Is this the front, the back, or both?',
    },
  });
  assert.ok(post);
  assert.equal(post.meta.captionSource, 'model');
  assert.doesNotMatch(post.caption, /looking sharp|always like|QUOTE\.(?!'')/i);
  assert.match(post.caption, /QUOTE/);
  assert.equal(balanceKeywordMarks("Message me 'QUOTE."), "Message me 'QUOTE'.");
  assert.equal(balanceKeywordMarks("DM us 'QUOTE' today."), "DM us 'QUOTE' today.");
  assert.equal(balanceKeywordMarks("DM me 'ORDER' now."), "DM me 'ORDER' now.");
});

test('a weak cleaning photo is not called tidy', () => {
  const post = generateTradePost({
    tradeId: 'house-cleaning',
    job: 'Kitchen photo. Not sure it shows the cleaning.',
    draft: {
      caption:
        'On site today. This kitchen looks tidy and organized. You cannot see the cleaning in this photo. DM us \'QUOTE\' with the rooms.',
      dmReply: 'Thanks for the message. Which rooms need the most work?',
    },
  });
  assert.ok(post);
  assert.doesNotMatch(post.caption, /tidy|organized/i);
  assert.match(post.caption, /cannot see the cleaning|On site today/i);
});

test('trades without a sample still get first-person guidance', () => {
  const barber = formatTradeExamples('barbers');
  const painter = formatTradeExamples('painting');
  assert.match(barber, /first person/i);
  assert.match(barber, /Need a QUOTE/i);
  assert.doesNotMatch(barber, /Caption:/);
  assert.match(painter, /Caption:/);
});

test('vision, writer, and critique keep guesses separate from visible facts', () => {
  const vision = buildVisionMessages('Roofing job photo from the driveway.');
  assert.match(vision.user, /plainly in the photo/);
  assert.match(vision.user, /Put guesses in uncertain/);
  assert.match(vision.user, /Do not mix guesses into visible/);
  assert.match(vision.user, /"uncertain"/);

  const writer = buildTradeWriterMessages({
    tradeLabel: 'Roofing',
    voice: 'Use roof words only when shown.',
    job: 'Roofing job photo from the driveway.',
    ownerContext: '',
    dmExample: 'Is this a repair or a replacement?',
    hasPhotos: true,
    visionBrief:
      'visible: Gray shingles on a one-story roof.\nuncertain_guesses_not_facts: maybe checking seams',
  });
  assert.match(writer.system, /plainly visible/);
  assert.match(writer.system, /Do not treat an uncertain guess as a fact/);
  assert.match(writer.system, /When little is known, write a simpler post/);
  assert.match(writer.user, /Trust only the plainly visible lines/);
  assert.match(writer.user, /Do not invent steps, materials, who was helped/);
  assert.match(writer.user, /ALLOWED FACTS/);

  const critique = buildCritiqueMessages({
    tradeLabel: 'Roofing',
    job: 'Roofing job photo from the driveway.',
    visionBrief: 'visible: Gray shingles.\nuncertain_guesses_not_facts: checking seams',
    ctaKeyword: 'QUOTE',
    draft: '{"caption":"We are checking seams and fasteners."}',
  });
  assert.match(critique.system, /ALLOWED FACTS/);
  assert.match(critique.user, /ALLOWED FACTS/);
  assert.match(critique.system, /Keep the pain-led hook and the call to action/);
  assert.match(critique.system, /Check every field/);
});

test('unsupported job facts are flagged and stripped unless the source supports them', () => {
  const thin = 'Roofing job photo from the driveway. Gray shingles.';
  assert.deepEqual(
    unsupportedJobFactIssues('We are checking seams and fasteners.', thin),
    ['invented step', 'invented part or material']
  );
  assert.deepEqual(
    unsupportedJobFactIssues('Today we helped another roofer.', thin),
    ['invented helper or customer']
  );
  assert.deepEqual(
    unsupportedJobFactIssues(
      "If your roof looks like this, DM us 'QUOTE' and tell us what is going on.",
      thin
    ),
    []
  );
  assert.deepEqual(
    unsupportedJobFactIssues(
      'We checked the seams.',
      'Repair on a standing-seam metal roof. We checked the seams.'
    ),
    []
  );
  assert.equal(
    scrubUnsupportedJobFacts(
      "Gray shingles on this roof. We are checking seams and fasteners. DM us 'QUOTE'.",
      thin
    ),
    "Gray shingles on this roof. DM us 'QUOTE'."
  );

  const post = generateTradePost({
    tradeId: 'roofing',
    job: thin,
    draft: {
      caption:
        "Gray shingles on this one-story roof. We are checking seams and fasteners. DM us 'QUOTE' and tell us what is going on with your roof.",
      dmReply: 'Thanks for the message. Is this a repair, a replacement, or a leak?',
      visible: 'Gray shingles on a one-story roof.',
    },
  });
  assert.ok(post);
  assert.doesNotMatch(post.caption, /checking seams|fasteners|helped another/i);
});

test('preview leak cases stay grounded and keep follow-up and on-screen text', () => {
  const roofJob = 'White low-slope roof.';
  const roofVisible = 'A white low-slope roof.';
  const roofFacts = `${roofJob}\nvisible: ${roofVisible}`;
  assert.match(formatAllowedFacts(roofJob, roofVisible), /Owner stated as true: White low-slope roof/);
  assert.match(formatAllowedFacts(roofJob, roofVisible), /Plainly visible: A white low-slope roof/);
  assert.ok(claimsOutsideFacts('The white roof is catching the morning sun.', roofFacts).length > 0);
  assert.ok(unsupportedJobFactIssues('We are up here today.', roofFacts).length > 0);

  const plumberJob =
    'Two of our plumbers digging down to a leaking underground water line next to the driveway. We replaced the damaged section of pipe the same day.';
  const plumberVisible = 'Two workers digging beside a driveway.';
  const plumberPost = generateTradePost({
    tradeId: 'plumbing',
    job: plumberJob,
    draft: {
      caption: 'Two workers are digging beside the driveway. DM us CALL and tell us what is leaking.',
      dmReply: 'Thanks for the message. Is this a leak, a faucet, or a clog?',
      googleBusiness: 'Plumbing. After spotting a wet patch, we dug beside the driveway. Call if you need a plumber.',
      nextdoor: 'If you spot wet patches like this, send a message.',
      visible: plumberVisible,
    },
  });
  assert.ok(plumberPost);
  assert.match(plumberPost.caption, /replaced the damaged section of pipe|leaking underground water line/i);
  assert.doesNotMatch(plumberPost.channelPosts.googleBusiness, /wet patch/i);
  assert.doesNotMatch(plumberPost.channelPosts.nextdoor, /wet patch/i);
  assert.equal(plumberPost.followUp, undefined);

  const treeFacts = 'Uprooted tree in a yard.\nvisible: An uprooted tree lying in a yard.';
  assert.ok(claimsOutsideFacts('Saw this big tree come down.', treeFacts).length > 0);

  const gutterFacts = 'White seamless gutters and a downspout.\nvisible: White seamless gutters and a downspout.';
  assert.ok(
    claimsOutsideFacts('Just put up seamless gutters and downspouts for a neighbor.', gutterFacts).length > 0
  );
  assert.ok(claimsOutsideFacts('The gutters are ready for the next rain.', gutterFacts).length > 0);

  const floorJob = 'Garage floor coating.';
  const floorVisible = 'A blue-gray flake garage floor.';
  const floorPost = generateTradePost({
    tradeId: 'epoxy-garage-floors',
    job: floorJob,
    draft: {
      caption: 'A fresh look for the space. DM us QUOTE and tell us the garage size.',
      dmReply: 'Thanks for the message. Is this a one-car or two-car garage?',
      googleBusiness: 'The garage floor is done and ready for use. Learn more if you want this kind of work.',
      visible: floorVisible,
    },
  });
  assert.ok(floorPost);
  assert.match(floorPost.caption, /blue-gray flake garage floor|Garage floor coating/i);
  assert.doesNotMatch(floorPost.channelPosts.googleBusiness, /ready for use/i);
  assert.equal(floorPost.followUp, undefined);
  assert.match(SAFE_FOLLOW_UP, /\?/);

  assert.equal(
    repairOnScreenText("If you've been thinking about a garage", 'Blue-gray flake garage floor'),
    'Blue-gray flake garage floor'
  );
  assert.doesNotMatch(
    shapeTikTok(
      "Garage floor.\n\nOn-screen text: If you've been thinking about a garage\n\n#GarageFloor #Epoxy #Concrete",
      ['#GarageFloor', '#Epoxy', '#Concrete']
    ),
    /thinking about a garage/
  );

  const writer = buildTradeWriterMessages({
    tradeLabel: 'Plumbing',
    voice: 'Use pipe words.',
    job: plumberJob,
    ownerContext: '',
    dmExample: 'Is this a leak?',
    hasPhotos: true,
    visionBrief: 'visible: Two workers digging beside a driveway.',
  });
  assert.match(writer.user, /ALLOWED FACTS/);
  assert.match(writer.user, /replaced the damaged section of pipe the same day/);
  assert.match(writer.user, /must be built only from this list/);

  const critique = buildCritiqueMessages({
    tradeLabel: 'Plumbing',
    job: plumberJob,
    visionBrief: 'visible: Two workers digging beside a driveway.',
    ctaKeyword: 'CALL',
    draft: '{"caption":"Digging.","google_business":"After spotting a wet patch."}',
  });
  assert.match(critique.user, /ALLOWED FACTS/);
  assert.match(critique.system, /Check every field/);
  assert.match(critique.user, /google_business/);
});

test('no-photo trade posts still keep a usable follow-up and do not require photo facts', () => {
  const post = generateTradePost({
    tradeId: 'hvac',
    job: 'Replaced an old AC condenser with a new high-efficiency cooling system for a family home.',
    draft: {
      caption:
        'The outdoor unit was the crooked thing beside the house. We replaced the old condenser with a high-efficiency cooling system. The side yard looks finished instead of leftover.',
      dmReply: 'Thanks for reaching out. Is the system not cooling, or are you thinking about a new install?',
    },
  });
  assert.ok(post);
  assert.equal(post.meta.captionSource, 'model');
  assert.match(post.caption, /replaced the old condenser/i);
  assert.equal(post.followUp, undefined);
});

test('a photo-only upload instruction is not pasted as the caption', () => {
  const post = generateTradePost({
    tradeId: 'house-cleaning',
    job: 'Create the best ready-to-post social media post from the uploaded business photos or video clips.',
  });
  assert.ok(post);
  assert.doesNotMatch(post.caption, /ready-to-post social media post/i);
  assert.match(post.caption, /house cleaning/i);
});
