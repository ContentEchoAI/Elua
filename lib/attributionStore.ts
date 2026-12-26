import { cookies } from 'next/headers';
import {
  ATTRIBUTION_COOKIE,
  VISITOR_COOKIE,
  attributionRowFromSnapshot,
  parseAttributionCookie,
  snapshotFromRow,
  snapshotFromUnknown,
  type AttributionSnapshot,
} from './attribution.ts';

async function getAdmin() {
  const { supabaseAdmin } = await import('./supabaseAdmin.ts');
  return supabaseAdmin;
}

function logStoreError(action: string, error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error && 'message' in error
        ? String((error as { message: unknown }).message)
        : 'unknown error';
  console.error(`attribution ${action} failed:`, message);
}

export async function readAttributionFromCookies(): Promise<AttributionSnapshot | null> {
  try {
    const store = await cookies();
    return parseAttributionCookie(store.get(ATTRIBUTION_COOKIE)?.value);
  } catch (error) {
    logStoreError('cookie read', error);
    return null;
  }
}

export async function persistVisitorAttribution(
  snapshot: AttributionSnapshot
): Promise<void> {
  try {
    const supabase = await getAdmin();
    const row = {
      ...attributionRowFromSnapshot(snapshot),
      updated_at: new Date().toISOString(),
    };
    const { data: existing, error: readError } = await supabase
      .from('visitor_attribution')
      .select('visitor_id, first_seen_at')
      .eq('visitor_id', snapshot.visitor_id)
      .maybeSingle();
    if (readError) throw readError;

    if (!existing) {
      const { error } = await supabase.from('visitor_attribution').insert(row);
      if (error) throw error;
      return;
    }

    const { error } = await supabase
      .from('visitor_attribution')
      .update({
        last_utm_source: row.last_utm_source,
        last_utm_medium: row.last_utm_medium,
        last_utm_campaign: row.last_utm_campaign,
        last_utm_content: row.last_utm_content,
        last_utm_term: row.last_utm_term,
        last_referrer: row.last_referrer,
        last_landing_path: row.last_landing_path,
        last_seen_at: row.last_seen_at,
        updated_at: row.updated_at,
      })
      .eq('visitor_id', snapshot.visitor_id);
    if (error) throw error;
  } catch (error) {
    logStoreError('visitor persist', error);
  }
}

export async function persistUserAttribution(input: {
  clerkUserId: string;
  email?: string | null;
  snapshot: AttributionSnapshot;
}): Promise<void> {
  try {
    const supabase = await getAdmin();
    const incoming = attributionRowFromSnapshot(input.snapshot);
    const { data: existing, error: readError } = await supabase
      .from('user_attribution')
      .select(
        'clerk_user_id, visitor_id, first_utm_source, first_utm_medium, first_utm_campaign, first_utm_content, first_utm_term, first_referrer, first_landing_path, first_seen_at'
      )
      .eq('clerk_user_id', input.clerkUserId)
      .maybeSingle();
    if (readError) throw readError;

    const now = new Date().toISOString();
    if (!existing) {
      const { error } = await supabase.from('user_attribution').insert({
        clerk_user_id: input.clerkUserId,
        email: input.email || null,
        ...incoming,
        signed_up_at: now,
        updated_at: now,
      });
      if (error) throw error;
      return;
    }

    const { error } = await supabase
      .from('user_attribution')
      .update({
        email: input.email || null,
        visitor_id: existing.visitor_id || incoming.visitor_id,
        last_utm_source: incoming.last_utm_source,
        last_utm_medium: incoming.last_utm_medium,
        last_utm_campaign: incoming.last_utm_campaign,
        last_utm_content: incoming.last_utm_content,
        last_utm_term: incoming.last_utm_term,
        last_referrer: incoming.last_referrer,
        last_landing_path: incoming.last_landing_path,
        last_seen_at: incoming.last_seen_at,
        updated_at: now,
      })
      .eq('clerk_user_id', input.clerkUserId);
    if (error) throw error;
  } catch (error) {
    logStoreError('user persist', error);
  }
}

export async function loadUserAttribution(
  clerkUserId: string
): Promise<AttributionSnapshot | null> {
  try {
    const supabase = await getAdmin();
    const { data, error } = await supabase
      .from('user_attribution')
      .select('*')
      .eq('clerk_user_id', clerkUserId)
      .maybeSingle();
    if (error) throw error;
    return snapshotFromRow(data as Record<string, unknown> | null);
  } catch (error) {
    logStoreError('user load', error);
    return null;
  }
}

export async function loadVisitorAttribution(
  visitorId: string
): Promise<AttributionSnapshot | null> {
  try {
    const supabase = await getAdmin();
    const { data, error } = await supabase
      .from('visitor_attribution')
      .select('*')
      .eq('visitor_id', visitorId)
      .maybeSingle();
    if (error) throw error;
    return snapshotFromRow(data as Record<string, unknown> | null);
  } catch (error) {
    logStoreError('visitor load', error);
    return null;
  }
}

export async function resolveCheckoutAttribution(input: {
  clerkUserId?: string | null;
  bodySnapshot?: unknown;
}): Promise<AttributionSnapshot | null> {
  if (input.clerkUserId) {
    const stored = await loadUserAttribution(input.clerkUserId);
    if (stored) return stored;
  }
  const fromBody = snapshotFromUnknown(input.bodySnapshot);
  if (fromBody) return fromBody;
  const fromCookie = await readAttributionFromCookies();
  if (fromCookie) return fromCookie;
  try {
    const store = await cookies();
    const visitorId = store.get(VISITOR_COOKIE)?.value;
    if (visitorId) return loadVisitorAttribution(visitorId);
  } catch (error) {
    logStoreError('visitor cookie', error);
  }
  return null;
}

export async function persistAttributionFromRequest(input: {
  clerkUserId?: string | null;
  email?: string | null;
  bodySnapshot?: unknown;
}): Promise<AttributionSnapshot | null> {
  const snapshot =
    snapshotFromUnknown(input.bodySnapshot) ||
    (await readAttributionFromCookies());
  if (!snapshot) return null;
  await persistVisitorAttribution(snapshot);
  if (input.clerkUserId) {
    await persistUserAttribution({
      clerkUserId: input.clerkUserId,
      email: input.email,
      snapshot,
    });
  }
  return snapshot;
}
