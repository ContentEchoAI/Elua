import { clerkClient } from '@clerk/nextjs/server';
import { hasActiveStripeProSubscription } from './stripePro.ts';
import { normalizeEmail } from './whopConfig.ts';

async function getAdmin() {
  const { supabaseAdmin } = await import('./supabaseAdmin.ts');
  return supabaseAdmin;
}

export async function clerkEmailsForUser(clerkUserId: string): Promise<string[]> {
  const clerk = await clerkClient();
  const user = await clerk.users.getUser(clerkUserId);
  const emails = new Set<string>();
  for (const entry of user.emailAddresses || []) {
    const normalized = normalizeEmail(entry.emailAddress);
    if (normalized) emails.add(normalized);
  }
  return [...emails];
}

export async function primaryEmailForUser(
  clerkUserId: string
): Promise<string | null> {
  const clerk = await clerkClient();
  const user = await clerk.users.getUser(clerkUserId);
  return (
    normalizeEmail(user.primaryEmailAddress?.emailAddress) ||
    normalizeEmail(user.emailAddresses[0]?.emailAddress)
  );
}

async function hasWhopProEntitlement(
  clerkUserId: string,
  emails: string[]
): Promise<boolean> {
  try {
    const supabase = await getAdmin();
    const { data: byClerk, error: clerkError } = await supabase
      .from('whop_pro_entitlements')
      .select('membership_id')
      .eq('clerk_user_id', clerkUserId)
      .in('status', ['pending', 'active'])
      .limit(1);
    if (clerkError) throw clerkError;
    if (byClerk && byClerk.length > 0) return true;

    for (const email of emails) {
      const { data, error } = await supabase
        .from('whop_pro_entitlements')
        .select('membership_id')
        .eq('email', email)
        .in('status', ['pending', 'active'])
        .limit(1);
      if (error) throw error;
      if (data && data.length > 0) return true;
    }
    return false;
  } catch (error) {
    console.error(
      'Whop entitlement lookup failed:',
      error instanceof Error ? error.message : 'unknown error'
    );
    return false;
  }
}

/** True when this free-user drip should stop because the person already paid for Pro. */
export async function hasPaidProAccess(clerkUserId: string): Promise<boolean> {
  try {
    const clerk = await clerkClient();
    const user = await clerk.users.getUser(clerkUserId);
    if (user.privateMetadata?.isPro === true) return true;

    const emails = await clerkEmailsForUser(clerkUserId);
    if (await hasWhopProEntitlement(clerkUserId, emails)) return true;

    const stripeCustomerId =
      typeof user.privateMetadata?.stripeCustomerId === 'string'
        ? user.privateMetadata.stripeCustomerId
        : null;
    return hasActiveStripeProSubscription({
      clerkUserId,
      stripeCustomerId,
      emails,
    });
  } catch (error) {
    console.error(
      'Paid access check failed:',
      error instanceof Error ? error.message : 'unknown error'
    );
    return false;
  }
}
