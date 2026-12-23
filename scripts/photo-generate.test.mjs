import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';

import { resolveServiceTrade } from '../lib/tradePost.ts';
import {
  generateTradePhotoPost,
  shrinkImageForVision,
} from '../lib/generatePhotoPost.ts';

const trade = resolveServiceTrade({ tradeId: 'landscaping' });

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
  };
}

function completion(content) {
  return jsonResponse({
    choices: [{ message: { content: JSON.stringify(content) } }],
    usage: { prompt_tokens: 10, completion_tokens: 20 },
  });
}

async function tinyJpegDataUrl(width, height) {
  const buffer = await sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 40, g: 120, b: 50 },
    },
  })
    .jpeg()
    .toBuffer();
  return `data:image/jpeg;base64,${buffer.toString('base64')}`;
}

test('photo trade posts call vision, then writer, then critique', async () => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    const system = body.messages[0].content;
    calls.push({
      model: body.model,
      maxTokens: body.max_completion_tokens,
      system,
    });
    if (system.includes('job photo')) {
      return completion({
        status: 'in_progress',
        visible: 'A worker is trimming the lawn edge along a brick path.',
        matches_note: true,
        completed_work: '',
        do_not_claim: '',
      });
    }
    if (system.includes('rereading')) {
      return completion({
        caption:
          "We edged the lawn along the brick path and left the walk clear. I cut the grass even beside the path. The flowering bushes are still in. DM us 'QUOTE' and tell us if it's the front, the back, or both.",
        dm_reply:
          'Thanks for reaching out. Which part of the yard is this for, the front, the back, or both?',
        google_business: 'Landscaping. Lawn edge trimmed along a brick path.',
        nextdoor: 'Hey neighbors. We trimmed the lawn edge along the brick path.',
        tiktok: 'Lawn edge trimmed.\n\nOn-screen text: Lawn edge trimmed',
      });
    }
    return completion({
      caption:
        "We edged the lawn along the brick path. The grass is cut even. DM us 'QUOTE' and tell us if it's the front, the back, or both.",
      dm_reply:
        'Thanks for reaching out. Which part of the yard is this for, the front, the back, or both?',
      google_business: 'Landscaping. Lawn edge along a brick path.',
      nextdoor: 'Hey neighbors. Lawn edge along a brick path.',
      tiktok: 'Lawn edge.\n\nOn-screen text: Lawn edge',
    });
  };

  try {
    const result = await generateTradePhotoPost({
      apiKey: 'test-key',
      model: 'gpt-4.1',
      trade,
      job: 'Yard cleanup before and after for a local lawn care business',
      ownerContext: 'Landscaping',
      images: [{ dataUrl: await tinyJpegDataUrl(80, 120), sourceType: 'image' }],
      outputs: ['Instagram Carousel', 'Facebook Post'],
    });

    assert.ok(result);
    assert.match(result.production_plan.caption, /brick path/i);
    assert.equal(result.production_plan.cta, 'QUOTE');
    assert.ok(result.production_plan.dm_reply);
    assert.ok(result.production_plan.hashtags.length > 0);
    assert.ok(result.production_plan.channel_posts.google_business);
    assert.deepEqual(
      calls.slice(0, 3).map((call) => call.model),
      ['gpt-4.1', 'gpt-4.1', 'gpt-4.1']
    );
    assert.equal(calls[0].maxTokens, 500);
    assert.equal(calls[1].maxTokens, 1600);
    assert.equal(calls[2].maxTokens, 1600);
    assert.match(calls[0].system, /job photo/);
    assert.match(calls[2].system, /rereading/);
    assert.equal(
      calls.some((call) => call.maxTokens === 9000),
      false
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('a failed writer call still returns a trade fallback post', async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async (_url, init) => {
    calls += 1;
    const body = JSON.parse(init.body);
    const system = body.messages[0].content;
    if (system.includes('job photo')) {
      return completion({
        status: 'unclear',
        visible: 'Lawn and brick path.',
        matches_note: true,
        completed_work: '',
        do_not_claim: '',
      });
    }
    return jsonResponse({ error: 'nope' }, 500);
  };

  try {
    const result = await generateTradePhotoPost({
      apiKey: 'test-key',
      model: 'gpt-4.1',
      trade,
      job: 'Yard cleanup before and after for a local lawn care business',
      ownerContext: 'Landscaping',
      images: [{ dataUrl: await tinyJpegDataUrl(64, 64), sourceType: 'image' }],
      outputs: ['Facebook Post'],
    });
    assert.ok(result);
    assert.ok(result.production_plan.caption.length > 20);
    assert.ok(calls >= 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('images larger than 1600px on the long side are shrunk', async () => {
  const original = await tinyJpegDataUrl(2000, 1200);
  const shrunk = await shrinkImageForVision(original);
  assert.notEqual(shrunk, original);
  const bytes = Buffer.from(shrunk.split(',')[1], 'base64');
  const meta = await sharp(bytes).metadata();
  assert.equal(Math.max(meta.width, meta.height), 1600);
});

test('images already within 1600px are left unchanged', async () => {
  const original = await tinyJpegDataUrl(800, 600);
  const shrunk = await shrinkImageForVision(original);
  assert.equal(shrunk, original);
});
