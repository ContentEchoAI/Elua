import assert from 'node:assert/strict';
import test from 'node:test';

import {
  appendAttributionToUrl,
  attributionToStripeMetadata,
  captureTouchFromLocation,
  mergeAttribution,
  parseAttributionCookie,
  sanitizeUtmValue,
  serializeAttributionCookie,
} from '../lib/attribution.ts';

test('captures UTM params, external referrer, and landing path', () => {
  const touch = captureTouchFromLocation({
    search: '?utm_source=instagram&utm_medium=social&utm_campaign=spring',
    pathname: '/pricing',
    referrer: 'https://l.instagram.com/',
    origin: 'https://www.eluaapp.com',
    now: new Date('2026-12-26T00:00:00.000Z'),
  });

  assert.equal(touch.utm_source, 'instagram');
  assert.equal(touch.utm_medium, 'social');
  assert.equal(touch.utm_campaign, 'spring');
  assert.equal(touch.referrer, 'https://l.instagram.com/');
  assert.equal(touch.landing_path, '/pricing');
});

test('ignores same-origin referrers and unsafe UTM values', () => {
  const touch = captureTouchFromLocation({
    search: '?utm_source=<script>',
    pathname: '/workspace',
    referrer: 'https://www.eluaapp.com/pricing',
    origin: 'https://www.eluaapp.com',
  });
  assert.equal(touch.utm_source, null);
  assert.equal(touch.referrer, null);
  assert.equal(sanitizeUtmValue('ok_value-1'), 'ok_value-1');
});

test('keeps first-touch attribution and updates last-touch on a new campaign', () => {
  const first = captureTouchFromLocation({
    search: '?utm_source=google&utm_medium=cpc',
    pathname: '/',
    referrer: 'https://www.google.com/',
    origin: 'https://www.eluaapp.com',
    now: new Date('2026-12-01T00:00:00.000Z'),
  });
  const initial = mergeAttribution(null, first, 'visitor_123456');
  const later = captureTouchFromLocation({
    search: '?utm_source=newsletter&utm_medium=email',
    pathname: '/pricing',
    referrer: '',
    origin: 'https://www.eluaapp.com',
    now: new Date('2026-12-20T00:00:00.000Z'),
  });
  const merged = mergeAttribution(initial, later, 'visitor_123456');

  assert.equal(merged.first.utm_source, 'google');
  assert.equal(merged.first.landing_path, '/');
  assert.equal(merged.last.utm_source, 'newsletter');
  assert.equal(merged.last.landing_path, '/pricing');
});

test('round-trips the attribution cookie and maps Stripe metadata', () => {
  const snapshot = mergeAttribution(
    null,
    captureTouchFromLocation({
      search: '?utm_source=facebook&utm_campaign=jobs',
      pathname: '/for/plumbing',
      referrer: 'https://facebook.com/',
      origin: 'https://www.eluaapp.com',
    }),
    'visitor_abcdef'
  );
  const parsed = parseAttributionCookie(serializeAttributionCookie(snapshot));
  assert.equal(parsed?.first.utm_source, 'facebook');
  assert.equal(parsed?.visitor_id, 'visitor_abcdef');

  const metadata = attributionToStripeMetadata(snapshot, {
    clerkUserId: 'user_123',
    plan: 'pro',
  });
  assert.equal(metadata.utm_source, 'facebook');
  assert.equal(metadata.utm_campaign, 'jobs');
  assert.equal(metadata.plan, 'pro');
  assert.equal(metadata.clerkUserId, 'user_123');
});

test('appends UTM params to Stripe Payment Links', () => {
  const snapshot = mergeAttribution(
    null,
    captureTouchFromLocation({
      search: '?utm_source=ig&utm_medium=social',
      pathname: '/',
      referrer: '',
      origin: 'https://www.eluaapp.com',
    }),
    'visitor_abcdef'
  );
  const url = appendAttributionToUrl(
    'https://buy.stripe.com/cNi00jaR16tP00bg1R4ow02',
    snapshot
  );
  assert.match(url, /utm_source=ig/);
  assert.match(url, /utm_medium=social/);
  assert.match(url, /client_reference_id=visitor_abcdef/);
});
