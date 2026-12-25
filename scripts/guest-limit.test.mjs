import assert from 'node:assert/strict';
import test from 'node:test';

import {
  GUEST_IP_DAILY_CAP_PRODUCTION,
  guestIpDailyCap,
  guestIpLimitReached,
  isRelaxedGenerationLimit,
  recordGuestIpHit,
  resetGenerationIpHits,
  signedInIpDailyCap,
} from '../lib/guestLimit.ts';

test('production guest IP cap is 2 per day', () => {
  assert.equal(
    guestIpDailyCap({
      NODE_ENV: 'production',
      VERCEL: '1',
      VERCEL_ENV: 'production',
    }),
    GUEST_IP_DAILY_CAP_PRODUCTION
  );
  assert.equal(GUEST_IP_DAILY_CAP_PRODUCTION, 2);
});

test('local and preview stay relaxed', () => {
  assert.equal(isRelaxedGenerationLimit({ NODE_ENV: 'development' }), true);
  assert.equal(
    isRelaxedGenerationLimit({
      NODE_ENV: 'production',
      VERCEL: '1',
      VERCEL_ENV: 'preview',
    }),
    true
  );
  assert.equal(isRelaxedGenerationLimit({ NODE_ENV: 'production' }), true);
  assert.equal(
    isRelaxedGenerationLimit({
      NODE_ENV: 'production',
      VERCEL_ENV: 'production',
      ELUA_RELAX_GUEST_LIMITS: '1',
    }),
    true
  );
  assert.equal(
    isRelaxedGenerationLimit({
      NODE_ENV: 'production',
      VERCEL: '1',
      VERCEL_ENV: 'production',
    }),
    false
  );
  assert.ok(
    guestIpDailyCap({
      NODE_ENV: 'production',
      VERCEL: '1',
      VERCEL_ENV: 'preview',
    }) > 2
  );
  assert.ok(
    signedInIpDailyCap({ NODE_ENV: 'development' }) >
      signedInIpDailyCap({
        NODE_ENV: 'production',
        VERCEL: '1',
        VERCEL_ENV: 'production',
      })
  );
});

test('guest IP hits trip the production cap', () => {
  resetGenerationIpHits();
  const env = { NODE_ENV: 'production', VERCEL: '1', VERCEL_ENV: 'production' };
  const ip = '203.0.113.10';
  assert.equal(guestIpLimitReached(ip, env), false);
  recordGuestIpHit(ip);
  assert.equal(guestIpLimitReached(ip, env), false);
  recordGuestIpHit(ip);
  assert.equal(guestIpLimitReached(ip, env), true);
  resetGenerationIpHits();
});
