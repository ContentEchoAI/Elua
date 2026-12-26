import assert from 'node:assert/strict';
import test from 'node:test';

import {
  ELUA_MAILING_ADDRESS,
  WHOP_ELUA_URL,
  buildOnboardingEmail,
  dueOnboardingEmail,
} from '../lib/onboardingEmails.ts';
import { sendResendEmail } from '../lib/resend.ts';

test('sends day 0 immediately, day 2 after two days, and day 5 after five days', () => {
  const enrolledAt = new Date('2026-12-01T00:00:00.000Z');
  assert.equal(
    dueOnboardingEmail({
      enrolledAt,
      now: new Date('2026-12-01T00:00:00.000Z'),
      day0SentAt: null,
      day2SentAt: null,
      day5SentAt: null,
    }),
    'day0'
  );
  assert.equal(
    dueOnboardingEmail({
      enrolledAt,
      now: new Date('2026-12-02T12:00:00.000Z'),
      day0SentAt: '2026-12-01T00:00:00.000Z',
      day2SentAt: null,
      day5SentAt: null,
    }),
    null
  );
  assert.equal(
    dueOnboardingEmail({
      enrolledAt,
      now: new Date('2026-12-03T00:00:00.000Z'),
      day0SentAt: '2026-12-01T00:00:00.000Z',
      day2SentAt: null,
      day5SentAt: null,
    }),
    'day2'
  );
  assert.equal(
    dueOnboardingEmail({
      enrolledAt,
      now: new Date('2026-12-06T00:00:00.000Z'),
      day0SentAt: '2026-12-01T00:00:00.000Z',
      day2SentAt: '2026-12-03T00:00:00.000Z',
      day5SentAt: null,
    }),
    'day5'
  );
});

test('onboarding emails use current prices, async offers, and a CAN-SPAM footer', () => {
  const unsubscribeUrl = 'https://www.eluaapp.com/unsubscribe?token=abc';
  const day0 = buildOnboardingEmail('day0', {
    appUrl: 'https://www.eluaapp.com',
    unsubscribeUrl,
  });
  const day2 = buildOnboardingEmail('day2', {
    appUrl: 'https://www.eluaapp.com',
    unsubscribeUrl,
  });
  const day5 = buildOnboardingEmail('day5', {
    appUrl: 'https://www.eluaapp.com',
    unsubscribeUrl,
  });

  for (const email of [day0, day2, day5]) {
    assert.match(email.html, new RegExp(ELUA_MAILING_ADDRESS.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(email.text, /Unsubscribe:/);
    assert.match(email.html, /unsubscribe\?token=abc/);
    assert.doesNotMatch(email.text, /phone call|book a call|schedule a call|demo with Brandon/i);
  }

  assert.match(day0.text, /branded job photo card/);
  assert.match(day0.text, /Before\/After split card/);
  assert.match(day0.text, /\/workspace/);

  assert.match(day2.text, /\$19\/month/);
  assert.match(day2.text, /\$99/);
  assert.match(day2.text, /\$179\/month/);
  assert.match(day2.text, /no calls needed/);

  assert.match(day5.text, /Instagram or Facebook mockup/);
  assert.match(day5.text, /upgrade=pro/);
  assert.match(day5.text, new RegExp(WHOP_ELUA_URL));
});

test('Resend helper skips sending when the API key is missing', async () => {
  const result = await sendResendEmail(
    {
      to: 'owner@example.com',
      subject: 'Hello',
      html: '<p>Hello</p>',
      text: 'Hello',
      unsubscribeUrl: 'https://www.eluaapp.com/unsubscribe?token=abc',
      idempotencyKey: 'test-key',
    },
    {}
  );
  assert.equal(result.ok, false);
  assert.equal(result.skipped, true);
});
