import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { resolveServiceTrade } from '../lib/tradePost.ts';
import { generateTradePhotoPost } from '../lib/generatePhotoPost.ts';

const trade = resolveServiceTrade({ tradeId: 'landscaping' });
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 1x1 JPEG. Browser canvas resizing already caps uploads and samples at 1600px.
const TINY_JPEG =
  'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAALCAABAAEDAREA/8QAHwAAAAwAAAAAAAAAAAAAAAAAAAQFAwIGAQAACAkKCwEAAwEBAAAAAAAAAAAAAAAAAAQFAwID/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AVN//2Q==';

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

function mockPhotoFetch() {
  return async (_url, init) => {
    const body = JSON.parse(init.body);
    const system = body.messages[0].content;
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
        follow_up:
          'Thanks. Is the lawn the main part, or do the beds need work too?',
        google_business: 'Landscaping. Lawn edge trimmed along a brick path.',
        nextdoor: 'Hey neighbors. We trimmed the lawn edge along the brick path.',
        tiktok: 'Lawn edge trimmed.\n\nOn-screen text: Lawn edge trimmed',
        on_screen_text: 'Lawn edge trimmed',
        audio_direction:
          'Use light outdoor work sounds with a steady pace. Check the platform trending audio tab before posting.',
      });
    }
    return completion({
      caption:
        "We edged the lawn along the brick path. The grass is cut even. DM us 'QUOTE' and tell us if it's the front, the back, or both.",
      dm_reply:
        'Thanks for reaching out. Which part of the yard is this for, the front, the back, or both?',
      follow_up:
        'Thanks. Is the lawn the main part, or do the beds need work too?',
      google_business: 'Landscaping. Lawn edge along a brick path.',
      nextdoor: 'Hey neighbors. Lawn edge along a brick path.',
      tiktok: 'Lawn edge.\n\nOn-screen text: Lawn edge',
      on_screen_text: 'Lawn edge',
      audio_direction: 'Use light outdoor work sounds.',
    });
  };
}

test('photo trade posts call vision, then writer, then critique', async () => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    const system = body.messages[0].content;
    const user = body.messages[1].content;
    const userText = Array.isArray(user)
      ? user.find((part) => part.type === 'text')?.text || ''
      : user;
    calls.push({
      model: body.model,
      maxTokens: body.max_completion_tokens,
      system,
      user: userText,
    });
    return mockPhotoFetch()(url, init);
  };

  try {
    const result = await generateTradePhotoPost({
      apiKey: 'test-key',
      model: 'gpt-4.1',
      trade,
      job: 'Yard cleanup before and after for a local lawn care business',
      ownerContext: 'Landscaping',
      images: [{ dataUrl: TINY_JPEG, sourceType: 'image' }],
      outputs: ['Instagram Carousel', 'Facebook Post'],
    });

    assert.ok(result);
    assert.match(result.production_plan.caption, /brick path/i);
    assert.equal(result.production_plan.cta, 'QUOTE');
    assert.ok(result.production_plan.dm_reply);
    assert.match(result.production_plan.follow_up_message, /lawn|beds/i);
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
    assert.match(calls[1].user, /ALLOWED FACTS/);
    assert.match(calls[2].system, /rereading/);
    assert.match(calls[2].user, /ALLOWED FACTS/);
    assert.ok(calls.length <= 4);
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
      images: [{ dataUrl: TINY_JPEG, sourceType: 'image' }],
      outputs: ['Facebook Post'],
    });
    assert.ok(result);
    assert.ok(result.production_plan.caption.length > 20);
    assert.ok(calls >= 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Reel, TikTok, and Shorts photo posts keep audio direction and on-screen text', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = mockPhotoFetch();

  try {
    for (const output of [
      'Instagram Reel',
      'TikTok Script',
      'YouTube Shorts Script',
    ]) {
      const result = await generateTradePhotoPost({
        apiKey: 'test-key',
        model: 'gpt-4.1',
        trade,
        job: 'Yard cleanup before and after for a local lawn care business',
        ownerContext: 'Landscaping',
        images: [{ dataUrl: TINY_JPEG, sourceType: 'image' }],
        outputs: [output],
      });
      assert.ok(result, output);
      assert.equal(typeof result.production_plan.audio_direction, 'string');
      assert.ok(result.production_plan.audio_direction.length > 10, output);
      assert.ok(Array.isArray(result.production_plan.on_screen_text), output);
      assert.ok(result.production_plan.on_screen_text.length > 0, output);
      assert.match(
        result.production_plan.on_screen_text.join(' '),
        /lawn edge/i
      );
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('a writer follow-up survives when critique omits the field', async () => {
  const originalFetch = globalThis.fetch;
  const writerFollowUp =
    'Thanks. Is this a leak, missing shingles, or a full roof look?';
  globalThis.fetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    const system = body.messages[0].content;
    if (system.includes('job photo')) {
      return completion({
        status: 'unclear',
        visible: 'Dark architectural shingles on a ranch roof.',
        uncertain: '',
        matches_note: true,
        completed_work: '',
        do_not_claim: '',
      });
    }
    if (system.includes('rereading')) {
      return completion({
        caption:
          "The dark shingles run straight across this ranch roof. I like how even the courses look from the driveway. The ridge line is closed. DM us 'INSPECT' and tell us what you are seeing.",
        dm_reply:
          'Thanks for reaching out. Is this a leak, missing shingles, or a full replacement?',
        google_business:
          'Dark architectural shingles on this ranch roof. Learn more if you want a look.',
        nextdoor:
          'Dark architectural shingles on this ranch roof. Send a message if you want a look.',
        tiktok:
          'Dark shingles.\n\nOn-screen text: Dark shingles on the roof\n\n#Roofing #Roof #Local',
        on_screen_text: 'Dark shingles on the roof',
      });
    }
    return completion({
      caption:
        "The dark shingles run straight across this ranch roof. I like how even the courses look. The ridge line is closed. DM us 'INSPECT' and tell us what you are seeing.",
      dm_reply:
        'Thanks for reaching out. Is this a leak, missing shingles, or a full replacement?',
      follow_up: writerFollowUp,
      google_business: 'Dark shingles on this ranch roof. Learn more.',
      nextdoor: 'Dark shingles on this ranch roof. Send a message.',
      tiktok: 'Dark shingles.\n\nOn-screen text: Dark shingles\n\n#Roofing #Roof #Local',
      on_screen_text: 'Dark shingles',
    });
  };

  try {
    const result = await generateTradePhotoPost({
      apiKey: 'test-key',
      model: 'gpt-4.1',
      trade: resolveServiceTrade({ tradeId: 'roofing' }),
      job: 'Architectural shingles on a ranch roof.',
      ownerContext: '',
      images: [{ dataUrl: TINY_JPEG, sourceType: 'image' }],
      outputs: ['Instagram Carousel'],
    });
    assert.ok(result);
    assert.equal(result.production_plan.follow_up_message, writerFollowUp);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('a long on-screen line falls back to a complete call-to-action phrase', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    const system = body.messages[0].content;
    if (system.includes('job photo')) {
      return completion({
        status: 'done',
        visible: 'A blue-gray flake garage floor.',
        uncertain: '',
        matches_note: true,
        completed_work: 'garage floor',
        do_not_claim: '',
      });
    }
    return completion({
      caption:
        "The blue-gray flake floor is in. I finished the garage this week. DM us 'QUOTE' and tell us the size of the floor.",
      dm_reply: 'Thanks for reaching out. About how big is the garage floor?',
      follow_up: 'Thanks. Is the floor bare concrete right now, or is there an old coating?',
      google_business:
        'Blue-gray flake garage floor. Learn more if you want a floor like this.',
      nextdoor:
        'Blue-gray flake garage floor on this job. Send a message if you want a quote.',
      tiktok:
        'Blue-gray flake floor.\n\nOn-screen text: If you want your garage floor to look like this\n\n#Garage #Floor #Local',
      on_screen_text: 'If you want your garage floor to look like this, send me QUOTE',
      audio_direction: 'Use light shop sounds and a steady pace.',
    });
  };

  try {
    const result = await generateTradePhotoPost({
      apiKey: 'test-key',
      model: 'gpt-4.1',
      trade,
      job: 'Blue-gray flake garage floor.',
      ownerContext: 'Landscaping',
      images: [{ dataUrl: TINY_JPEG, sourceType: 'image' }],
      outputs: ['TikTok Script'],
    });
    assert.ok(result);
    assert.deepEqual(result.production_plan.on_screen_text, ['DM QUOTE about this job']);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('generate photo module loads when sharp native library is missing', () => {
  const routeSource = fs.readFileSync(
    path.join(repoRoot, 'app/api/generate/route.ts'),
    'utf8'
  );
  const photoSource = fs.readFileSync(
    path.join(repoRoot, 'lib/generatePhotoPost.ts'),
    'utf8'
  );
  const packageJson = JSON.parse(
    fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8')
  );

  assert.equal(packageJson.dependencies?.sharp, undefined);
  assert.doesNotMatch(routeSource, /from ['"]sharp['"]/);
  assert.doesNotMatch(photoSource, /from ['"]sharp['"]/);
  assert.match(routeSource, /generateTradePhotoPost/);

  const poison = `
    import Module from 'node:module';
    const originalLoad = Module._load;
    Module._load = function (request, parent, isMain) {
      if (request === 'sharp' || String(request).includes('/sharp') || String(request).includes('@img/sharp')) {
        const error = new Error('Could not load the "sharp" module using the linux-x64 runtime. libvips-cpp.so.8.18.8: cannot open shared object file');
        error.code = 'ERR_DLOPEN_FAILED';
        throw error;
      }
      return originalLoad.apply(this, arguments);
    };
    const photo = await import(${JSON.stringify(path.join(repoRoot, 'lib/generatePhotoPost.ts'))});
    if (typeof photo.generateTradePhotoPost !== 'function') {
      throw new Error('generateTradePhotoPost missing');
    }
    console.log('generate-photo-module-loaded');
  `;

  const result = spawnSync(
    process.execPath,
    ['--input-type=module', '-e', poison],
    {
      cwd: repoRoot,
      encoding: 'utf8',
      env: process.env,
    }
  );

  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /generate-photo-module-loaded/);
});
