/**
 * In-app event names and a sanitizer so logs never keep photos, captions,
 * emails, or other personal content. Inserts must never throw to callers.
 */

export const ALLOWED_EVENTS = [
  'demo_photo',
  'demo_upload',
  'demo_result',
  'guest_generate',
  'guest_signup_click',
  'signed_in_generate',
  'free_limit_reached',
  'pro_checkout_start',
] as const;

export type AllowedEvent = (typeof ALLOWED_EVENTS)[number];

const ALLOWED_EVENT_SET = new Set<string>(ALLOWED_EVENTS);

const ALLOWED_PROP_KEYS = new Set([
  'trade',
  'source',
  'plan',
  'reason',
  'signed_in',
  'surface',
]);

const SAFE_PROP_VALUE = /^[a-z0-9_.:-]{1,64}$/i;

export function isAllowedEvent(name: string): name is AllowedEvent {
  return ALLOWED_EVENT_SET.has(name);
}

export function sanitizeEventProps(
  props: Record<string, unknown> | undefined
): Record<string, string | number | boolean> {
  if (!props || typeof props !== 'object') return {};

  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!ALLOWED_PROP_KEYS.has(key)) continue;
    if (typeof value === 'boolean') {
      clean[key] = value;
      continue;
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      clean[key] = value;
      continue;
    }
    if (typeof value === 'string' && SAFE_PROP_VALUE.test(value)) {
      clean[key] = value;
    }
  }
  return clean;
}

export async function recordEvent(
  name: AllowedEvent,
  props?: Record<string, unknown>
): Promise<void> {
  try {
    const { supabaseAdmin } = await import('./supabaseAdmin');
    const { error } = await supabaseAdmin.from('events').insert({
      name,
      props: sanitizeEventProps(props),
    });
    if (error) {
      console.error('event insert error:', error.message);
    }
  } catch (error) {
    console.error(
      'event log failed:',
      error instanceof Error ? error.message : 'unknown error'
    );
  }
}
