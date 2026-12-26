import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { snapshotFromUnknown } from '@/lib/attribution';
import {
  persistAttributionFromRequest,
  persistUserAttribution,
  readAttributionFromCookies,
} from '@/lib/attributionStore';
import { enrollFreeUserInOnboardingDrip } from '@/lib/onboardingDrip';
import { primaryEmailForUser } from '@/lib/paidAccess';

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  }

  let body: unknown = null;
  try {
    body = await req.json();
  } catch {
    body = null;
  }

  const email = await primaryEmailForUser(userId).catch(() => null);
  const snapshot =
    snapshotFromUnknown(body) || (await readAttributionFromCookies());

  if (snapshot) {
    await persistAttributionFromRequest({
      clerkUserId: userId,
      email,
      bodySnapshot: snapshot,
    });
  } else if (email) {
    await persistUserAttribution({
      clerkUserId: userId,
      email,
      snapshot: {
        visitor_id: `user_${userId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 70)}`,
        first: {
          utm_source: null,
          utm_medium: null,
          utm_campaign: null,
          utm_content: null,
          utm_term: null,
          referrer: null,
          landing_path: '/workspace',
          captured_at: new Date().toISOString(),
        },
        last: {
          utm_source: null,
          utm_medium: null,
          utm_campaign: null,
          utm_content: null,
          utm_term: null,
          referrer: null,
          landing_path: '/workspace',
          captured_at: new Date().toISOString(),
        },
      },
    });
  }

  await enrollFreeUserInOnboardingDrip(userId);
  return NextResponse.json({ ok: true });
}
