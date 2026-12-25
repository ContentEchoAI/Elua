import assert from 'node:assert/strict';
import test from 'node:test';

import {
  isAllowedEvent,
  sanitizeEventProps,
} from '../lib/events.ts';

test('allows the guest and signed-in funnel events', () => {
  for (const name of [
    'demo_photo',
    'demo_upload',
    'demo_result',
    'guest_generate',
    'guest_signup_click',
    'signed_in_generate',
    'free_limit_reached',
    'pro_checkout_start',
  ]) {
    assert.equal(isAllowedEvent(name), true);
  }
  assert.equal(isAllowedEvent('caption_saved'), false);
});

test('drops photos, captions, emails, and unknown keys from event props', () => {
  const clean = sanitizeEventProps({
    trade: 'demo-yard',
    source: 'upload',
    plan: 'free',
    signed_in: true,
    caption: 'Edged the lawn along the brick path',
    email: 'owner@example.com',
    photo: 'data:image/jpeg;base64,abc',
    clerkUserId: 'user_123',
    reason: 'guest',
  });

  assert.deepEqual(clean, {
    trade: 'demo-yard',
    source: 'upload',
    plan: 'free',
    signed_in: true,
    reason: 'guest',
  });
});
