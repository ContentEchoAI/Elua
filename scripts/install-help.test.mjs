import assert from 'node:assert/strict';
import test from 'node:test';

import {
  hasFinishedInstallPost,
  installGuide,
  isIosSafariUserAgent,
  shouldShowInstallCard,
} from '../lib/installHelp.ts';

const safari =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const ipadSafari =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15';
const chromeIos =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1';
const instagram =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 312.0.0.0.0';
const facebook =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/450.0.0.0;]';
const androidChrome =
  'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
const samsung =
  'Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36';
const firefox =
  'Mozilla/5.0 (Android 14; Mobile; rv:120.0) Gecko/120.0 Firefox/120.0';
const desktopChrome =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

test('iPhone and iPad Safari get the Share steps', () => {
  for (const userAgent of [safari, ipadSafari]) {
    const guide = installGuide({ userAgent, ios: true });
    assert.equal(guide.id, 'ios-safari');
    assert.match(guide.steps.join(' '), /Share button/);
    assert.match(guide.steps.join(' '), /Add to Home Screen/);
  }
  assert.equal(isIosSafariUserAgent(safari), true);
});

test('iOS Chrome, Instagram, and Facebook say to open Safari', () => {
  for (const userAgent of [chromeIos, instagram, facebook]) {
    const guide = installGuide({ userAgent, ios: true });
    assert.equal(guide.id, 'ios-other');
    assert.match(guide.steps[0], /Safari/);
    assert.match(guide.steps.join(' '), /www\.eluaapp\.com/);
    assert.match(guide.steps.join(' '), /Add to Home Screen/);
  }
});

test('Android, Samsung, Firefox, and desktop get menu steps', () => {
  assert.equal(installGuide({ userAgent: androidChrome, ios: false }).id, 'android');
  assert.equal(installGuide({ userAgent: samsung, ios: false }).id, 'samsung');
  assert.equal(installGuide({ userAgent: firefox, ios: false }).id, 'firefox');
  assert.equal(installGuide({ userAgent: desktopChrome, ios: false }).id, 'desktop');
  for (const userAgent of [androidChrome, samsung, firefox, desktopChrome]) {
    const guide = installGuide({ userAgent, ios: false });
    assert.ok(guide.steps.length >= 2);
  }
});

function memoryStorage(values = {}) {
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null;
    },
  };
}

test('first-time visitors have not finished a post', () => {
  assert.equal(hasFinishedInstallPost(memoryStorage()), false);
  assert.equal(
    hasFinishedInstallPost(memoryStorage({ 'elua-install-dismissed': '1' })),
    false
  );
});

test('a finished post, guest post, or saved generation count unlocks install', () => {
  assert.equal(
    hasFinishedInstallPost(memoryStorage({ 'elua-finished-post': '1' })),
    true
  );
  assert.equal(
    hasFinishedInstallPost(memoryStorage({ eluaGuestUsed: '1' })),
    true
  );
  assert.equal(
    hasFinishedInstallPost(memoryStorage({ generationsUsed: '2' })),
    true
  );
});

test('the install card stays hidden until a post is finished', () => {
  const phone = {
    dismissed: false,
    standalone: false,
    appleMobile: true,
    android: false,
    compactViewport: true,
  };
  assert.equal(
    shouldShowInstallCard({ ...phone, finishedPost: false }),
    false
  );
  assert.equal(
    shouldShowInstallCard({ ...phone, finishedPost: true }),
    true
  );
  assert.equal(
    shouldShowInstallCard({ ...phone, finishedPost: true, dismissed: true }),
    false
  );
  assert.equal(
    shouldShowInstallCard({
      ...phone,
      finishedPost: true,
      standalone: true,
    }),
    false
  );
});
