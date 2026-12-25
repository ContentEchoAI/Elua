/**
 * Anonymous generation limits.
 * Production guests: 1 successful free post per browser cookie, and 2 attempts
 * per IP per UTC day. Local and Vercel preview stay relaxed so development
 * and QA are not blocked.
 */

export const GUEST_USED_COOKIE = 'elua_guest_used';
export const GUEST_IP_DAILY_CAP_PRODUCTION = 2;
export const GUEST_IP_DAILY_CAP_RELAXED = 40;
export const SIGNED_IN_IP_DAILY_CAP_PRODUCTION = 30;
export const SIGNED_IN_IP_DAILY_CAP_RELAXED = 400;

type IpHit = { count: number; day: string };

const guestIpHits = new Map<string, IpHit>();
const signedInIpHits = new Map<string, IpHit>();

export function utcDay(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function clientIpFrom(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

export function isRelaxedGenerationLimit(
  env: NodeJS.ProcessEnv = process.env
): boolean {
  if (env.ELUA_RELAX_GUEST_LIMITS === '1') return true;
  if (env.NODE_ENV !== 'production') return true;
  // `next start` on a laptop is production mode, but it is still local work.
  if (!env.VERCEL) return true;
  return env.VERCEL_ENV === 'preview' || env.VERCEL_ENV === 'development';
}

export function guestIpDailyCap(env: NodeJS.ProcessEnv = process.env): number {
  return isRelaxedGenerationLimit(env)
    ? GUEST_IP_DAILY_CAP_RELAXED
    : GUEST_IP_DAILY_CAP_PRODUCTION;
}

export function signedInIpDailyCap(
  env: NodeJS.ProcessEnv = process.env
): number {
  return isRelaxedGenerationLimit(env)
    ? SIGNED_IN_IP_DAILY_CAP_RELAXED
    : SIGNED_IN_IP_DAILY_CAP_PRODUCTION;
}

function prune(map: Map<string, IpHit>, day: string) {
  if (map.size <= 5000) return;
  for (const [key, value] of map) {
    if (value.day !== day) map.delete(key);
  }
}

function hitCount(map: Map<string, IpHit>, ip: string, day: string): number {
  const entry = map.get(ip);
  if (!entry || entry.day !== day) return 0;
  return entry.count;
}

function recordHit(map: Map<string, IpHit>, ip: string, day: string) {
  const current = hitCount(map, ip, day);
  map.set(ip, { day, count: current + 1 });
  prune(map, day);
}

export function guestIpLimitReached(
  ip: string,
  env: NodeJS.ProcessEnv = process.env,
  now = new Date()
): boolean {
  return hitCount(guestIpHits, ip, utcDay(now)) >= guestIpDailyCap(env);
}

export function signedInIpLimitReached(
  ip: string,
  env: NodeJS.ProcessEnv = process.env,
  now = new Date()
): boolean {
  return hitCount(signedInIpHits, ip, utcDay(now)) >= signedInIpDailyCap(env);
}

export function recordGuestIpHit(ip: string, now = new Date()) {
  recordHit(guestIpHits, ip, utcDay(now));
}

export function recordSignedInIpHit(ip: string, now = new Date()) {
  recordHit(signedInIpHits, ip, utcDay(now));
}

/** Test helper. */
export function resetGenerationIpHits() {
  guestIpHits.clear();
  signedInIpHits.clear();
}
