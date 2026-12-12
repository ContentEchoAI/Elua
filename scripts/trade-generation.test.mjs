import assert from 'node:assert/strict';
import test from 'node:test';

import { SERVICE_TRADES } from '../lib/serviceTrades.ts';
import {
  auditTradePost,
  buildTradePrompt,
  generateTradePost,
  resolveServiceTrade,
} from '../lib/tradePost.ts';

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
    assert.equal(post.hashtags.length >= 5 && post.hashtags.length <= 15, true);
    if (entry.id === 'barbers') {
      assert.match(post.caption, /barber/i);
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
  assert.match(post.caption, /barber/i);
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
  const prompt = buildTradePrompt(trade);
  assert.match(prompt, /Barbers/);
  assert.match(prompt, /DM BOOK/);
  assert.match(prompt, /lawn/i);
  assert.match(prompt, /never invent a price/i);
});
