export const DEFAULT_RESEND_FROM_EMAIL = 'Elua <brandon@eluaapp.com>';

export type ResendSendInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
  unsubscribeUrl: string;
  idempotencyKey: string;
};

export type ResendSendResult =
  | { ok: true; id: string | null; skipped?: false }
  | { ok: false; skipped: true; reason: 'missing_api_key' }
  | { ok: false; skipped?: false; reason: string };

export function getResendFromEmail(
  env: NodeJS.ProcessEnv = process.env
): string {
  return env.RESEND_FROM_EMAIL?.trim() || DEFAULT_RESEND_FROM_EMAIL;
}

export async function sendResendEmail(
  input: ResendSendInput,
  env: NodeJS.ProcessEnv = process.env
): Promise<ResendSendResult> {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.warn(
      'RESEND_API_KEY is not configured; skipping email send without failing the caller.'
    );
    return { ok: false, skipped: true, reason: 'missing_api_key' };
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': input.idempotencyKey.slice(0, 256),
      },
      body: JSON.stringify({
        from: getResendFromEmail(env),
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
        headers: {
          'List-Unsubscribe': `<${input.unsubscribeUrl}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      }),
    });

    const payload = (await response.json().catch(() => null)) as
      | { id?: string; message?: string }
      | null;

    if (!response.ok) {
      const reason = payload?.message || `Resend HTTP ${response.status}`;
      console.error('Resend send failed:', reason);
      return { ok: false, reason };
    }

    return { ok: true, id: payload?.id || null };
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'unknown error';
    console.error('Resend send failed:', reason);
    return { ok: false, reason };
  }
}
