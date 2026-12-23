import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

import {
  buildChannelPosts,
  dropUngroundedClaims,
  extractArea,
  finalizeChannelPosts,
  readChannelPosts,
  shapeTikTok,
} from '../lib/channelPosts.ts';
import { generateTradePost } from '../lib/tradePost.ts';

const YARD =
  'Front yard spring cleanup with fresh dark mulch in the beds, hedges trimmed level, and a striped lawn.';

function tags(text) {
  return text.match(/#[\p{L}\p{N}_]+/gu) || [];
}

function wordCount(text) {
  return text.split(/\s+/).filter(Boolean).length;
}

test('fallback versions restate the job without hashtags, prices, or a guessed city', () => {
  const posts = buildChannelPosts({
    caption: `${YARD}\n\nDM QUOTE and tell me which part of the yard you want done.`,
    cta: 'QUOTE',
    tradeLabel: 'Landscaping',
    hashtags: ['#Landscaping', '#LawnCare', '#YardCleanup', '#Mulch', '#LocalService'],
    context: YARD,
  });

  assert.match(posts.googleBusiness, /mulch/i);
  assert.match(posts.googleBusiness, /Landscaping/);
  assert.match(posts.googleBusiness, /Learn more/);
  assert.doesNotMatch(posts.googleBusiness, /#/);
  assert.doesNotMatch(posts.googleBusiness, /\$\d|guarantee|5 stars|customers love/i);
  assert.equal(wordCount(posts.googleBusiness) <= 300, true);
  assert.equal(posts.googleBusiness.length <= 1500, true);
  assert.doesNotMatch(posts.googleBusiness, /\b(Austin|Irvine|Dallas|Miami)\b/);

  assert.match(posts.nextdoor, /Hey neighbors/);
  assert.match(posts.nextdoor, /mulch/i);
  assert.match(posts.nextdoor, /send a message/i);
  assert.doesNotMatch(posts.nextdoor, /#/);
  assert.doesNotMatch(posts.nextdoor, /\b(Austin|Irvine|Dallas|Miami)\b/);

  const tiktokTags = tags(posts.tiktok);
  assert.equal(tiktokTags.length >= 3 && tiktokTags.length <= 5, true);
  assert.match(posts.tiktok, /mulch/i);
});

test('uses a city only when the job names it, and maps book and call buttons', () => {
  const area = extractArea('Mobile detailing in Irvine this afternoon.');
  assert.equal(area, 'Irvine');
  assert.equal(extractArea('Finished the yard. In Irvine.'), 'Irvine');
  assert.equal(extractArea('Yard cleanup before and after for a local lawn care business'), '');

  const posts = buildChannelPosts({
    caption: 'We detailed a black sedan in the driveway.',
    cta: 'CALL',
    tradeLabel: 'Auto detailing',
    area,
    hashtags: ['#AutoDetailing', '#CarDetail', '#Detailing'],
    context: 'Mobile detailing in Irvine.',
  });
  assert.match(posts.googleBusiness, /Irvine/);
  assert.match(posts.googleBusiness, /Call/);
  assert.match(posts.nextdoor, /Irvine/);
  assert.doesNotMatch(posts.nextdoor, /#/);

  const booked = buildChannelPosts({
    caption: 'Short almond nails in soft pink with a chrome tip.',
    cta: 'BOOK',
    tradeLabel: 'Nails',
    hashtags: ['#Nails', '#NailTech', '#Manicure'],
    context: 'Fresh manicure.',
  });
  assert.match(booked.googleBusiness, /Book/);
});

test('Spanish jobs stay in Spanish and do not pick up hashtags', () => {
  const posts = buildChannelPosts({
    caption:
      'Limpiamos el patio y pusimos mantillo oscuro en los macizos del frente.',
    cta: 'QUOTE',
    tradeLabel: 'Jardinería',
    hashtags: ['#Jardineria', '#Patio', '#Limpieza'],
    context: 'Limpiamos el patio para los vecinos de la zona.',
  });
  assert.match(posts.nextdoor, /Hola, vecinos/);
  assert.match(posts.googleBusiness, /Más información/);
  assert.match(posts.googleBusiness, /mantillo/i);
  assert.doesNotMatch(posts.googleBusiness, /#/);
  assert.doesNotMatch(posts.nextdoor, /#/);
  assert.equal(tags(posts.tiktok).length >= 3 && tags(posts.tiktok).length <= 5, true);
});

test('model copy is kept when it matches the caption, and claims that were not in the job are removed', () => {
  const caption = 'We edged the front beds and laid dark mulch in Irvine.';
  const posts = finalizeChannelPosts(
    {
      google_business:
        'Landscaping in Irvine. We edged the front beds and laid dark mulch. Customers love the result and it is guaranteed for $150. Learn more if you want this kind of work.',
      nextdoor:
        'Hey neighbors around Irvine. We edged the front beds and laid dark mulch. Send a message if you want the same help.',
      tiktok:
        'Edged the front beds and laid dark mulch.\n\n#Landscaping #Mulch #IrvineYards #YardCleanup #LawnCare #ExtraTag #AnotherOne',
    },
    {
      caption,
      cta: 'QUOTE',
      tradeLabel: 'Landscaping',
      hashtags: ['#Landscaping', '#Mulch', '#YardCleanup'],
      context: 'Front beds in Irvine.',
    }
  );

  assert.match(posts.googleBusiness, /front beds/i);
  assert.doesNotMatch(posts.googleBusiness, /\$150|guaranteed|Customers love/i);
  assert.doesNotMatch(posts.googleBusiness, /#/);
  assert.match(posts.nextdoor, /neighbors/i);
  assert.doesNotMatch(posts.nextdoor, /#/);
  const tiktokTags = tags(posts.tiktok);
  assert.equal(tiktokTags.length <= 5, true);
  assert.equal(tiktokTags.length >= 3, true);
});

test('a version about a different job is replaced with copy from the caption', () => {
  const posts = finalizeChannelPosts(
    {
      google_business:
        'Soft pink nails with a chrome French tip. Learn more if you want this kind of work.',
      nextdoor: 'Hey neighbors. Soft pink nails with a chrome tip. Send a message.',
      tiktok: 'Soft pink nails.\n\n#Nails #NailTech #Manicure',
    },
    {
      caption: 'We edged the front beds and laid dark mulch.',
      cta: 'QUOTE',
      tradeLabel: 'Landscaping',
      hashtags: ['#Landscaping', '#Mulch', '#YardCleanup', '#LawnCare'],
      context: 'Front yard mulch.',
    }
  );
  assert.match(posts.googleBusiness, /mulch/i);
  assert.doesNotMatch(posts.googleBusiness, /nails/i);
  assert.match(posts.nextdoor, /mulch/i);
  assert.match(posts.tiktok, /mulch/i);
});

test('a Google update longer than 300 words is shortened', () => {
  const caption = 'We edged the front beds and laid dark mulch along the walk.';
  const padded = `${caption} ${Array.from({ length: 340 }, () => 'detail').join(' ')} Learn more.`;
  const posts = finalizeChannelPosts(
    {
      google_business: padded,
      nextdoor: `Hey neighbors. ${caption} Send a message if you want help.`,
      tiktok: `${caption}\n\n#Landscaping #Mulch #YardCleanup`,
    },
    {
      caption,
      cta: 'QUOTE',
      tradeLabel: 'Landscaping',
      hashtags: ['#Landscaping', '#Mulch', '#YardCleanup'],
      context: caption,
    }
  );
  assert.equal(wordCount(posts.googleBusiness) <= 300, true);
  assert.equal(posts.googleBusiness.length <= 1500, true);
  assert.match(posts.googleBusiness, /mulch/i);
});

test('older saved results without these fields read as empty', () => {
  assert.equal(readChannelPosts(undefined), null);
  assert.equal(readChannelPosts({}), null);
  assert.equal(readChannelPosts({ caption: 'old post' }), null);
  const posts = readChannelPosts({
    google_business: 'We laid dark mulch. Learn more.',
    nextdoor: '',
    tiktok: '',
  });
  assert.equal(posts.googleBusiness.includes('mulch'), true);
  assert.equal(posts.nextdoor, '');
  assert.equal(posts.tiktok, '');
});

test('ungrounded prices are dropped even when a nearby sentence is fine', () => {
  const cleaned = dropUngroundedClaims(
    'We laid dark mulch in the front beds.\nThe job was guaranteed for $150.',
    'We laid dark mulch in the front beds.'
  );
  assert.match(cleaned, /mulch/i);
  assert.doesNotMatch(cleaned, /\$150|guaranteed/i);
});

test('a photo fallback Nextdoor post does not open with a neighbor greeting', () => {
  const posts = buildChannelPosts({
    caption: 'The uprooted tree is still across the yard. Message us if you want it cleared.',
    cta: 'QUOTE',
    tradeLabel: 'Tree service',
    neighborGreeting: false,
  });
  assert.doesNotMatch(posts.nextdoor, /Hey neighbors|Hola, vecinos/);
  assert.match(posts.nextdoor, /uprooted tree/i);
});

test('TikTok keeps a long on-screen phrase instead of cutting it', () => {
  const text = shapeTikTok(
    'Garage floor.\n\nOn-screen text: If you want your garage floor to look like this',
    ['#Garage']
  );
  assert.match(text, /On-screen text: If you want your garage floor to look like this/);
  assert.doesNotMatch(text, /to look like$/m);
});

test('TikTok keeps at most five hashtags', () => {
  const text = shapeTikTok('Fresh mulch in the front beds.', [
    '#One',
    '#Two',
    '#Three',
    '#Four',
    '#Five',
    '#Six',
  ]);
  assert.equal(tags(text).length, 5);
  assert.match(text, /Fresh mulch/);
});

test('every trade post includes the three paste versions', () => {
  const post = generateTradePost({
    tradeId: 'landscaping',
    job: YARD,
  });
  assert.ok(post);
  assert.match(post.channelPosts.googleBusiness, /Learn more/);
  assert.doesNotMatch(post.channelPosts.googleBusiness, /#|\$\d|guarantee/i);
  assert.match(post.channelPosts.nextdoor, /Hey neighbors/);
  assert.doesNotMatch(post.channelPosts.nextdoor, /#/);
  const tiktokTags = tags(post.channelPosts.tiktok);
  assert.equal(tiktokTags.length >= 3 && tiktokTags.length <= 5, true);

  const fromModel = generateTradePost({
    tradeId: 'landscaping',
    job: YARD,
    draft: {
      caption:
        'The bed edges had disappeared. Fresh dark mulch is in the beds, the hedges are trimmed level, and the lawn is striped. The front reads finished from the curb.',
      dmReply: 'Thanks for reaching out. Is this the front yard, the backyard, or both?',
      googleBusiness:
        'Landscaping. Front yard spring cleanup with fresh dark mulch in the beds and hedges trimmed level. Learn more if you want this kind of work.',
      nextdoor:
        'Hey neighbors. Front yard spring cleanup with fresh dark mulch in the beds and hedges trimmed level. Send a message if you want help.',
      tiktok:
        'Fresh dark mulch in the beds.\n\n#Landscaping #Mulch #YardCleanup #Hedges',
    },
  });
  assert.equal(fromModel.meta.captionSource, 'model');
  assert.match(fromModel.channelPosts.googleBusiness, /dark mulch/i);
  assert.doesNotMatch(fromModel.channelPosts.googleBusiness, /#/);
  assert.match(fromModel.channelPosts.nextdoor, /neighbors/i);
});

test('the generation prompt asks for the three versions on the same call', () => {
  const source = fs.readFileSync(
    new URL('../app/api/generate/route.ts', import.meta.url),
    'utf8'
  );
  assert.match(source, /"channel_posts"/);
  assert.match(source, /"google_business"/);
  assert.match(source, /"nextdoor"/);
  assert.match(source, /"tiktok"/);
  assert.match(source, /Google Business Profile update/);
  assert.match(source, /Do not invent a city/);
});
