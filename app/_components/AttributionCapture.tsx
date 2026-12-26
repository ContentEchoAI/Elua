'use client';

import { useEffect } from 'react';
import {
  ATTRIBUTION_COOKIE,
  ATTRIBUTION_COOKIE_MAX_AGE,
  ATTRIBUTION_STORAGE_KEY,
  VISITOR_COOKIE,
  VISITOR_STORAGE_KEY,
  captureTouchFromLocation,
  createVisitorId,
  mergeAttribution,
  parseAttributionCookie,
  sanitizeVisitorId,
  serializeAttributionCookie,
  snapshotFromUnknown,
  type AttributionSnapshot,
} from '@/lib/attribution';

function readCookie(name: string): string | null {
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return rest.join('=');
  }
  return null;
}

function writeCookie(name: string, value: string) {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${value}; Path=/; Max-Age=${ATTRIBUTION_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
}

function readStoredSnapshot(): AttributionSnapshot | null {
  try {
    const fromStorage = snapshotFromUnknown(
      JSON.parse(window.localStorage.getItem(ATTRIBUTION_STORAGE_KEY) || 'null')
    );
    if (fromStorage) return fromStorage;
  } catch {
    // Ignore unreadable localStorage and fall back to the cookie.
  }
  return parseAttributionCookie(readCookie(ATTRIBUTION_COOKIE));
}

function persistSnapshot(snapshot: AttributionSnapshot) {
  try {
    window.localStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(snapshot));
    window.localStorage.setItem(VISITOR_STORAGE_KEY, snapshot.visitor_id);
  } catch {
    // Private mode can block localStorage; cookies still keep attribution.
  }
  writeCookie(ATTRIBUTION_COOKIE, serializeAttributionCookie(snapshot));
  writeCookie(VISITOR_COOKIE, snapshot.visitor_id);
}

export function readClientAttribution(): AttributionSnapshot | null {
  if (typeof window === 'undefined') return null;
  return readStoredSnapshot();
}

export function AttributionCapture() {
  useEffect(() => {
    const existing = readStoredSnapshot();
    const visitorId =
      existing?.visitor_id ||
      sanitizeVisitorId(window.localStorage.getItem(VISITOR_STORAGE_KEY)) ||
      sanitizeVisitorId(readCookie(VISITOR_COOKIE)) ||
      createVisitorId();

    const incoming = captureTouchFromLocation({
      search: window.location.search,
      pathname: window.location.pathname,
      referrer: document.referrer,
      origin: window.location.origin,
    });
    const snapshot = mergeAttribution(existing, incoming, visitorId);
    persistSnapshot(snapshot);

    fetch('/api/attribution/touch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(snapshot),
    }).catch(() => {});
  }, []);

  return null;
}
