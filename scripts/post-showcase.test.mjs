import assert from 'node:assert/strict';
import test from 'node:test';

import { generateTradePost, hashtagsFor, resolveServiceTrade } from '../lib/tradePost.ts';
import {
  formatFacebookCaption,
  formatInstagramCaption,
  isBoilerplateJobNote,
  polishGeneratedCaption,
  stripStandaloneCtaKeyword,
} from '../lib/postCopy.ts';
import { canvasSize, coverRect, wrapCanvasText } from '../lib/visualPost.ts';
import { applyPostAngle } from '../lib/postAngles.ts';
import { buildTradeWriterMessages, voiceIssues } from '../lib/tradeQuality.ts';

const LIVE_CAPTION =
  'Backyard patio and fire pit we just finished, stone pavers, built-in stone seating, and plenty of space for relaxing. I like how the table fits right in. Want a QUOTE for your own backyard project?';
const LIVE_JOB =
  'Backyard patio and fire pit we just finished, stone pavers, built-in stone seating, and plenty of space for relaxing.';

test('standalone CTA keyword lines are stripped from the preview caption', () => {
  const cleaned = stripStandaloneCtaKeyword(
    'Patio is in.\n\nComment or DM "QUOTE" and tell me about your yard.\n\nQUOTE\n\n#Pavers',
    'QUOTE'
  );
  assert.doesNotMatch(cleaned, /^QUOTE$/m);
  assert.match(cleaned, /Comment or DM "QUOTE"/);
});

test('live paver caption drops filler, awkward CTA, and a pasted opening', () => {
  const polished = polishGeneratedCaption(LIVE_CAPTION, {
    job: LIVE_JOB,
    keyword: 'QUOTE',
    ctaSentence: 'Comment or DM "QUOTE" and tell me which part of the yard you want done.',
  });
  assert.doesNotMatch(polished, /I like how the table fits right in/i);
  assert.doesNotMatch(polished, /Want a QUOTE/i);
  assert.doesNotMatch(polished, /^QUOTE$/m);
  assert.match(polished, /"QUOTE"/);
  assert.equal(
    polished.toLowerCase().startsWith('backyard patio and fire pit we just finished'),
    false
  );
});

test('fallback copy never pastes a local-business boilerplate note', () => {
  const job = 'Yard cleanup and edging for a local landscaping business.';
  assert.equal(isBoilerplateJobNote(job), true);
  const post = generateTradePost({ tradeId: 'landscaping', job });
  assert.ok(post);
  assert.doesNotMatch(post.caption, /for a local landscaping business/i);
  assert.doesNotMatch(post.caption, /Yard cleanup and edging for a local/i);
  assert.match(post.caption, /"QUOTE"/);
  assert.ok(post.facebookCaption);
  assert.notEqual(post.facebookCaption, post.caption);
});

test('demo lawn-care notes become owner voice instead of the prompt', () => {
  const post = generateTradePost({
    tradeId: 'lawn-care',
    job: 'Yard cleanup before and after for a local lawn care business',
  });
  assert.ok(post);
  assert.doesNotMatch(post.caption, /for a local lawn care business/i);
  assert.match(post.caption, /lawn/i);
});

test('patio hardscape jobs do not get transformation, curb, or maintenance tags', () => {
  const trade = resolveServiceTrade({ tradeId: 'landscaping' });
  assert.ok(trade);
  const tags = hashtagsFor(
    trade,
    'Backyard patio and fire pit with stone pavers and built-in stone seating.'
  );
  assert.equal(tags.includes('#YardTransformation'), false);
  assert.equal(tags.includes('#CurbAppeal'), false);
  assert.equal(tags.includes('#LandscapeMaintenance'), false);
  assert.equal(tags.some((tag) => /paver|patio|firepit|hardscap|backyard/i.test(tag)), true);
});

test('before and after yard work can still use transformation tags', () => {
  const trade = resolveServiceTrade({ tradeId: 'landscaping' });
  assert.ok(trade);
  const tags = hashtagsFor(
    trade,
    'Front yard before and after cleanup with fresh mulch and edged beds by the curb.'
  );
  assert.equal(tags.includes('#BeforeAndAfter') || tags.includes('#YardTransformation'), true);
  const patio = hashtagsFor(
    trade,
    'Backyard patio and fire pit with stone pavers.',
    ['#YardTransformation', '#CurbAppeal', '#LandscapeMaintenance']
  );
  assert.equal(patio.includes('#YardTransformation'), false);
  assert.equal(patio.includes('#CurbAppeal'), false);
  assert.equal(patio.includes('#LandscapeMaintenance'), false);
});

test('Instagram and Facebook captions are formatted differently', () => {
  const ig = formatInstagramCaption(
    'Stone pavers and a fire pit. We finished this patio.\n\nComment or DM "QUOTE" and tell me about your yard.',
    ['#Pavers', '#Patio'],
    'QUOTE'
  );
  const fb = formatFacebookCaption(
    'Stone pavers and a fire pit. We finished this patio.\n\nComment or DM "QUOTE" and tell me about your yard.',
    { tradeLabel: 'Landscaping', keyword: 'QUOTE' }
  );
  assert.match(ig, /#Pavers/);
  assert.doesNotMatch(fb, /#Pavers/);
  assert.notEqual(ig, fb);
});

test('writer and critique prompts ban the live copy flaws', () => {
  const writer = buildTradeWriterMessages({
    tradeLabel: 'Landscaping',
    voice: 'Talk about the yard.',
    job: LIVE_JOB,
    ownerContext: '',
    dmExample: 'Which part of the yard?',
    hasPhotos: true,
    ctaKeyword: 'QUOTE',
  });
  assert.match(writer.system, /Never copy the owner job note/);
  assert.match(writer.system, /I like how the table fits right in/);
  assert.match(writer.system, /Want a QUOTE for your own backyard project/);
  assert.match(writer.user, /facebook_caption/);
  assert.match(writer.user, /no CurbAppeal on a backyard photo/);
  const issues = voiceIssues(LIVE_CAPTION, LIVE_JOB);
  assert.ok(issues.some((issue) => /job note|QUOTE|looking sharp/i.test(issue)));
});

test('angle switcher rewrites the caption without a stray keyword line', () => {
  const angled = applyPostAngle(
    'Beds cleaned up, edges cut, and the yard ready to show.\n\nComment or DM "QUOTE" and tell me which part of the yard you want done.',
    'estimate',
    { tradeLabel: 'Landscaping', keyword: 'QUOTE' }
  );
  assert.match(angled.caption, /"QUOTE"/);
  assert.doesNotMatch(angled.caption, /^QUOTE$/m);
  assert.notEqual(angled.caption, angled.facebookCaption);
});

test('visual post helpers size a social canvas and wrap overlay text', () => {
  assert.deepEqual(canvasSize('portrait'), { width: 1080, height: 1350 });
  assert.deepEqual(canvasSize('square'), { width: 1080, height: 1080 });
  const crop = coverRect(1600, 2400, 1080, 1350);
  assert.equal(crop.sw > 0 && crop.sh > 0, true);
  const lines = wrapCanvasText('Stone pavers and a fire pit in the backyard', 20, (value) => value.length);
  assert.ok(lines.length >= 2);
});
