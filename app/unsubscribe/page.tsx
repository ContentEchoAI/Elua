import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/content';
import { unsubscribeByToken } from '@/lib/onboardingDrip';
import { PageShell } from '../_components/SiteChrome';

export const metadata: Metadata = pageMetadata(
  'Unsubscribe | Elua',
  'Stop Elua onboarding emails.',
  '/unsubscribe'
);

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  let ok = false;
  let message = 'This unsubscribe link is missing or invalid.';

  if (token) {
    try {
      ok = await unsubscribeByToken(token);
      message = ok
        ? 'You are unsubscribed from Elua onboarding emails.'
        : 'This unsubscribe link is missing or invalid.';
    } catch {
      message = 'Could not unsubscribe right now. Email brandon@eluaapp.com and we will take care of it.';
    }
  }

  return (
    <PageShell>
      <h1 className="font-serif text-3xl font-semibold">
        {ok ? 'Unsubscribed' : 'Unsubscribe'}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#F6F1E7]/80">{message}</p>
    </PageShell>
  );
}
