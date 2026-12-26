import { randomBytes } from 'node:crypto';
import { getAppUrl } from './appUrl.ts';
import {
  buildOnboardingEmail,
  dueOnboardingEmail,
  type OnboardingEmailKind,
} from './onboardingEmails.ts';
import { hasPaidProAccess, primaryEmailForUser } from './paidAccess.ts';
import { sendResendEmail } from './resend.ts';
import { normalizeEmail } from './whopConfig.ts';

type DripRow = {
  clerk_user_id: string;
  email: string;
  status: 'active' | 'completed' | 'skipped_paid' | 'unsubscribed';
  enrolled_at: string;
  day0_sent_at: string | null;
  day2_sent_at: string | null;
  day5_sent_at: string | null;
};

async function getAdmin() {
  const { supabaseAdmin } = await import('./supabaseAdmin.ts');
  return supabaseAdmin;
}

function logDripError(action: string, error: unknown) {
  console.error(
    `onboarding drip ${action} failed:`,
    error instanceof Error ? error.message : 'unknown error'
  );
}

function newUnsubscribeToken(): string {
  return randomBytes(24).toString('hex');
}

export function unsubscribeUrlForToken(
  token: string,
  env: NodeJS.ProcessEnv = process.env
): string {
  return `${getAppUrl(env)}/unsubscribe?token=${encodeURIComponent(token)}`;
}

async function ensureEmailPreference(input: {
  email: string;
  clerkUserId: string;
}): Promise<{ token: string; unsubscribed: boolean } | null> {
  const supabase = await getAdmin();
  const { data: existing, error: readError } = await supabase
    .from('email_preferences')
    .select('unsubscribe_token, unsubscribed_at, clerk_user_id')
    .eq('email', input.email)
    .maybeSingle();
  if (readError) throw readError;

  if (existing?.unsubscribe_token) {
    if (!existing.clerk_user_id) {
      await supabase
        .from('email_preferences')
        .update({
          clerk_user_id: input.clerkUserId,
          updated_at: new Date().toISOString(),
        })
        .eq('email', input.email);
    }
    return {
      token: existing.unsubscribe_token as string,
      unsubscribed: Boolean(existing.unsubscribed_at),
    };
  }

  const token = newUnsubscribeToken();
  const { error } = await supabase.from('email_preferences').insert({
    email: input.email,
    clerk_user_id: input.clerkUserId,
    unsubscribe_token: token,
  });
  if (error) {
    const { data: raced, error: racedError } = await supabase
      .from('email_preferences')
      .select('unsubscribe_token, unsubscribed_at')
      .eq('email', input.email)
      .maybeSingle();
    if (racedError) throw racedError;
    if (!raced?.unsubscribe_token) throw error;
    return {
      token: raced.unsubscribe_token as string,
      unsubscribed: Boolean(raced.unsubscribed_at),
    };
  }
  return { token, unsubscribed: false };
}

async function markDripStatus(
  clerkUserId: string,
  status: DripRow['status'],
  extra?: Record<string, unknown>
) {
  const supabase = await getAdmin();
  const { error } = await supabase
    .from('onboarding_drip')
    .update({
      status,
      updated_at: new Date().toISOString(),
      ...extra,
    })
    .eq('clerk_user_id', clerkUserId);
  if (error) throw error;
}

async function sendDueEmail(row: DripRow): Promise<boolean> {
  const email = normalizeEmail(row.email);
  if (!email) return false;

  if (await hasPaidProAccess(row.clerk_user_id)) {
    await markDripStatus(row.clerk_user_id, 'skipped_paid');
    return false;
  }

  const preference = await ensureEmailPreference({
    email,
    clerkUserId: row.clerk_user_id,
  });
  if (!preference) return false;
  if (preference.unsubscribed) {
    await markDripStatus(row.clerk_user_id, 'unsubscribed');
    return false;
  }

  const kind = dueOnboardingEmail({
    enrolledAt: new Date(row.enrolled_at),
    day0SentAt: row.day0_sent_at,
    day2SentAt: row.day2_sent_at,
    day5SentAt: row.day5_sent_at,
  });
  if (!kind) {
    if (row.day0_sent_at && row.day2_sent_at && row.day5_sent_at) {
      await markDripStatus(row.clerk_user_id, 'completed');
    }
    return false;
  }

  const unsubscribeUrl = unsubscribeUrlForToken(preference.token);
  const message = buildOnboardingEmail(kind, {
    appUrl: getAppUrl(),
    unsubscribeUrl,
  });
  const result = await sendResendEmail({
    to: email,
    subject: message.subject,
    html: message.html,
    text: message.text,
    unsubscribeUrl,
    idempotencyKey: `elua-onboarding-${row.clerk_user_id}-${kind}`,
  });

  const supabase = await getAdmin();
  if (!result.ok) {
    await supabase
      .from('onboarding_drip')
      .update({
        last_error: result.reason,
        updated_at: new Date().toISOString(),
      })
      .eq('clerk_user_id', row.clerk_user_id);
    return false;
  }

  const sentField =
    kind === 'day0' ? 'day0_sent_at' : kind === 'day2' ? 'day2_sent_at' : 'day5_sent_at';
  const now = new Date().toISOString();
  const { error } = await supabase
    .from('onboarding_drip')
    .update({
      [sentField]: now,
      last_error: null,
      status: kind === 'day5' ? 'completed' : 'active',
      updated_at: now,
    })
    .eq('clerk_user_id', row.clerk_user_id)
    .is(sentField, null);
  if (error) throw error;
  return true;
}

export async function enrollFreeUserInOnboardingDrip(
  clerkUserId: string
): Promise<void> {
  try {
    const email = await primaryEmailForUser(clerkUserId);
    if (!email) return;

    if (await hasPaidProAccess(clerkUserId)) {
      const supabase = await getAdmin();
      await supabase.from('onboarding_drip').upsert(
        {
          clerk_user_id: clerkUserId,
          email,
          status: 'skipped_paid',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'clerk_user_id' }
      );
      return;
    }

    const preference = await ensureEmailPreference({ email, clerkUserId });
    if (preference?.unsubscribed) {
      const supabase = await getAdmin();
      await supabase.from('onboarding_drip').upsert(
        {
          clerk_user_id: clerkUserId,
          email,
          status: 'unsubscribed',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'clerk_user_id' }
      );
      return;
    }

    const supabase = await getAdmin();
    const { data: existing, error: readError } = await supabase
      .from('onboarding_drip')
      .select(
        'clerk_user_id, email, status, enrolled_at, day0_sent_at, day2_sent_at, day5_sent_at'
      )
      .eq('clerk_user_id', clerkUserId)
      .maybeSingle();
    if (readError) throw readError;

    if (!existing) {
      const { error } = await supabase.from('onboarding_drip').insert({
        clerk_user_id: clerkUserId,
        email,
        status: 'active',
      });
      if (error) throw error;
    } else if (existing.status !== 'active') {
      return;
    }

    const { data: row, error: reloadError } = await supabase
      .from('onboarding_drip')
      .select(
        'clerk_user_id, email, status, enrolled_at, day0_sent_at, day2_sent_at, day5_sent_at'
      )
      .eq('clerk_user_id', clerkUserId)
      .maybeSingle();
    if (reloadError) throw reloadError;
    if (row?.status === 'active') {
      await sendDueEmail(row as DripRow);
    }
  } catch (error) {
    logDripError('enroll', error);
  }
}

export async function processOnboardingDripBatch(limit = 50): Promise<{
  scanned: number;
  sent: number;
}> {
  const supabase = await getAdmin();
  const { data, error } = await supabase
    .from('onboarding_drip')
    .select(
      'clerk_user_id, email, status, enrolled_at, day0_sent_at, day2_sent_at, day5_sent_at'
    )
    .eq('status', 'active')
    .order('enrolled_at', { ascending: true })
    .limit(limit);
  if (error) throw error;

  let sent = 0;
  for (const row of (data || []) as DripRow[]) {
    try {
      if (await sendDueEmail(row)) sent += 1;
    } catch (error) {
      logDripError(`send ${row.clerk_user_id}`, error);
    }
  }
  return { scanned: data?.length || 0, sent };
}

export async function unsubscribeByToken(token: string): Promise<boolean> {
  const clean = token.trim();
  if (!/^[a-f0-9]{32,80}$/i.test(clean)) return false;
  const supabase = await getAdmin();
  const { data, error } = await supabase
    .from('email_preferences')
    .select('email, clerk_user_id')
    .eq('unsubscribe_token', clean)
    .maybeSingle();
  if (error) throw error;
  if (!data?.email) return false;

  const now = new Date().toISOString();
  const { error: updateError } = await supabase
    .from('email_preferences')
    .update({ unsubscribed_at: now, updated_at: now })
    .eq('unsubscribe_token', clean);
  if (updateError) throw updateError;

  if (data.clerk_user_id) {
    await supabase
      .from('onboarding_drip')
      .update({ status: 'unsubscribed', updated_at: now })
      .eq('clerk_user_id', data.clerk_user_id);
  } else {
    await supabase
      .from('onboarding_drip')
      .update({ status: 'unsubscribed', updated_at: now })
      .eq('email', data.email);
  }
  return true;
}

export type { OnboardingEmailKind };
