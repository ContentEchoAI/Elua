/*
 * Minimal service worker so Elua can be installed.
 * It does not cache anything. Authenticated pages, API responses, Clerk,
 * Stripe checkout, and uploads must keep going straight to the network.
 */
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', () => {
  // Network only. Do not call respondWith — that would intercept auth,
  // checkout, uploads, and workspace requests.
});
