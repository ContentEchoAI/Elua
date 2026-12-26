/**
 * First-touch and last-touch marketing attribution.
 * Safe to import from client or server. Values are sanitized and length-capped
 * so they can be stored in cookies, Supabase, and Stripe metadata.
 */

export const ATTRIBUTION_COOKIE = 'elua_attribution';
export const VISITOR_COOKIE = 'elua_visitor_id';
export const ATTRIBUTION_STORAGE_KEY = 'elua_attribution';
export const VISITOR_STORAGE_KEY = 'elua_visitor_id';
export const ATTRIBUTION_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];

export type AttributionTouch = {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  referrer: string | null;
  landing_path: string | null;
  captured_at: string;
};

export type AttributionSnapshot = {
  visitor_id: string;
  first: AttributionTouch;
  last: AttributionTouch;
};

const UTM_VALUE = /^[a-zA-Z0-9._~:/?#\[\]@!$&'()*+,;=%-]{1,150}$/;
const VISITOR_ID = /^[a-zA-Z0-9_-]{8,80}$/;
const LANDING_PATH = /^\/[a-zA-Z0-9._~:/?#[\]@!$&'()*+,;=%-]{0,199}$/;

function clip(value: string, max: number): string {
  return value.length > max ? value.slice(0, max) : value;
}

export function sanitizeUtmValue(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || !UTM_VALUE.test(trimmed)) return null;
  return trimmed;
}

export function sanitizeVisitorId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return VISITOR_ID.test(trimmed) ? trimmed : null;
}

export function sanitizeLandingPath(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith('/')) return null;
  const pathOnly = trimmed.split('#')[0] || '/';
  if (pathOnly === '/') return '/';
  return LANDING_PATH.test(pathOnly) ? clip(pathOnly, 200) : null;
}

export function sanitizeReferrer(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return clip(url.toString(), 500);
  } catch {
    return null;
  }
}

export function emptyTouch(now = new Date()): AttributionTouch {
  return {
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    utm_content: null,
    utm_term: null,
    referrer: null,
    landing_path: null,
    captured_at: now.toISOString(),
  };
}

export function touchFromUnknown(value: unknown, now = new Date()): AttributionTouch {
  const record =
    value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  const captured =
    typeof record.captured_at === 'string' && record.captured_at.trim()
      ? record.captured_at.trim()
      : now.toISOString();
  return {
    utm_source: sanitizeUtmValue(record.utm_source),
    utm_medium: sanitizeUtmValue(record.utm_medium),
    utm_campaign: sanitizeUtmValue(record.utm_campaign),
    utm_content: sanitizeUtmValue(record.utm_content),
    utm_term: sanitizeUtmValue(record.utm_term),
    referrer: sanitizeReferrer(record.referrer),
    landing_path: sanitizeLandingPath(record.landing_path),
    captured_at: captured,
  };
}

export function snapshotFromUnknown(value: unknown): AttributionSnapshot | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const visitorId = sanitizeVisitorId(record.visitor_id);
  if (!visitorId) return null;
  return {
    visitor_id: visitorId,
    first: touchFromUnknown(record.first),
    last: touchFromUnknown(record.last),
  };
}

export function parseAttributionCookie(raw: string | undefined | null): AttributionSnapshot | null {
  if (!raw) return null;
  try {
    return snapshotFromUnknown(JSON.parse(decodeURIComponent(raw)));
  } catch {
    try {
      return snapshotFromUnknown(JSON.parse(raw));
    } catch {
      return null;
    }
  }
}

export function serializeAttributionCookie(snapshot: AttributionSnapshot): string {
  return encodeURIComponent(JSON.stringify(snapshot));
}

export function hasCampaignParams(touch: AttributionTouch): boolean {
  return UTM_KEYS.some((key) => Boolean(touch[key]));
}

export function captureTouchFromLocation(input: {
  search: string;
  pathname: string;
  referrer: string;
  origin: string;
  now?: Date;
}): AttributionTouch {
  const now = input.now ?? new Date();
  const params = new URLSearchParams(
    input.search.startsWith('?') ? input.search.slice(1) : input.search
  );
  let referrer = sanitizeReferrer(input.referrer);
  if (referrer) {
    try {
      if (new URL(referrer).origin === input.origin) referrer = null;
    } catch {
      referrer = null;
    }
  }
  return {
    utm_source: sanitizeUtmValue(params.get('utm_source')),
    utm_medium: sanitizeUtmValue(params.get('utm_medium')),
    utm_campaign: sanitizeUtmValue(params.get('utm_campaign')),
    utm_content: sanitizeUtmValue(params.get('utm_content')),
    utm_term: sanitizeUtmValue(params.get('utm_term')),
    referrer,
    landing_path: sanitizeLandingPath(input.pathname || '/'),
    captured_at: now.toISOString(),
  };
}

export function mergeAttribution(
  existing: AttributionSnapshot | null,
  incoming: AttributionTouch,
  visitorId: string
): AttributionSnapshot {
  if (!existing) {
    return { visitor_id: visitorId, first: incoming, last: incoming };
  }
  const last = hasCampaignParams(incoming)
    ? incoming
    : {
        ...existing.last,
        referrer: incoming.referrer || existing.last.referrer,
        landing_path: existing.last.landing_path,
        captured_at: existing.last.captured_at,
      };
  return {
    visitor_id: existing.visitor_id || visitorId,
    first: existing.first,
    last,
  };
}

export function createVisitorId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

function metaValue(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  return clip(value, 500);
}

/** Stripe metadata values must be strings of at most 500 characters. */
export function attributionToStripeMetadata(
  snapshot: AttributionSnapshot | null,
  extra?: Record<string, string | null | undefined>
): Record<string, string> {
  const metadata: Record<string, string> = {};
  const assign = (key: string, value: string | null | undefined) => {
    const clean = metaValue(value);
    if (clean) metadata[key] = clean;
  };

  if (snapshot) {
    assign('visitor_id', snapshot.visitor_id);
    assign('utm_source', snapshot.first.utm_source);
    assign('utm_medium', snapshot.first.utm_medium);
    assign('utm_campaign', snapshot.first.utm_campaign);
    assign('utm_content', snapshot.first.utm_content);
    assign('utm_term', snapshot.first.utm_term);
    assign('referrer', snapshot.first.referrer);
    assign('landing_path', snapshot.first.landing_path);
    assign('last_utm_source', snapshot.last.utm_source);
    assign('last_utm_medium', snapshot.last.utm_medium);
    assign('last_utm_campaign', snapshot.last.utm_campaign);
    assign('last_utm_content', snapshot.last.utm_content);
    assign('last_utm_term', snapshot.last.utm_term);
    assign('last_referrer', snapshot.last.referrer);
    assign('last_landing_path', snapshot.last.landing_path);
  }

  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      assign(key, value);
    }
  }
  return metadata;
}

export function attributionToPaymentLinkParams(
  snapshot: AttributionSnapshot | null
): URLSearchParams {
  const params = new URLSearchParams();
  if (!snapshot) return params;
  const touch = hasCampaignParams(snapshot.last) ? snapshot.last : snapshot.first;
  for (const key of UTM_KEYS) {
    const value = touch[key];
    if (value) params.set(key, value);
  }
  if (snapshot.visitor_id) {
    params.set('client_reference_id', snapshot.visitor_id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 200));
  }
  return params;
}

export function appendAttributionToUrl(
  url: string,
  snapshot: AttributionSnapshot | null
): string {
  try {
    const parsed = new URL(url);
    const extra = attributionToPaymentLinkParams(snapshot);
    extra.forEach((value, key) => {
      if (!parsed.searchParams.has(key)) parsed.searchParams.set(key, value);
    });
    return parsed.toString();
  } catch {
    return url;
  }
}

export function attributionRowFromSnapshot(snapshot: AttributionSnapshot) {
  return {
    visitor_id: snapshot.visitor_id,
    first_utm_source: snapshot.first.utm_source,
    first_utm_medium: snapshot.first.utm_medium,
    first_utm_campaign: snapshot.first.utm_campaign,
    first_utm_content: snapshot.first.utm_content,
    first_utm_term: snapshot.first.utm_term,
    first_referrer: snapshot.first.referrer,
    first_landing_path: snapshot.first.landing_path,
    first_seen_at: snapshot.first.captured_at,
    last_utm_source: snapshot.last.utm_source,
    last_utm_medium: snapshot.last.utm_medium,
    last_utm_campaign: snapshot.last.utm_campaign,
    last_utm_content: snapshot.last.utm_content,
    last_utm_term: snapshot.last.utm_term,
    last_referrer: snapshot.last.referrer,
    last_landing_path: snapshot.last.landing_path,
    last_seen_at: snapshot.last.captured_at,
  };
}

export function snapshotFromRow(
  row: Record<string, unknown> | null | undefined
): AttributionSnapshot | null {
  if (!row) return null;
  const visitorId = sanitizeVisitorId(row.visitor_id) || 'unknown_visitor';
  return {
    visitor_id: visitorId,
    first: {
      utm_source: sanitizeUtmValue(row.first_utm_source),
      utm_medium: sanitizeUtmValue(row.first_utm_medium),
      utm_campaign: sanitizeUtmValue(row.first_utm_campaign),
      utm_content: sanitizeUtmValue(row.first_utm_content),
      utm_term: sanitizeUtmValue(row.first_utm_term),
      referrer: sanitizeReferrer(row.first_referrer),
      landing_path: sanitizeLandingPath(row.first_landing_path),
      captured_at:
        typeof row.first_seen_at === 'string'
          ? row.first_seen_at
          : new Date().toISOString(),
    },
    last: {
      utm_source: sanitizeUtmValue(row.last_utm_source),
      utm_medium: sanitizeUtmValue(row.last_utm_medium),
      utm_campaign: sanitizeUtmValue(row.last_utm_campaign),
      utm_content: sanitizeUtmValue(row.last_utm_content),
      utm_term: sanitizeUtmValue(row.last_utm_term),
      referrer: sanitizeReferrer(row.last_referrer),
      landing_path: sanitizeLandingPath(row.last_landing_path),
      captured_at:
        typeof row.last_seen_at === 'string'
          ? row.last_seen_at
          : new Date().toISOString(),
    },
  };
}
