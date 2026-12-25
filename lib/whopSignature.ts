import { createHmac, timingSafeEqual } from 'node:crypto';

export const WHOP_WEBHOOK_TOLERANCE_SECONDS = 5 * 60;

export class WhopWebhookConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WhopWebhookConfigError';
  }
}

export class WhopWebhookSignatureError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WhopWebhookSignatureError';
  }
}

export type WhopWebhookHeaders = {
  id: string;
  timestamp: string;
  signature: string;
};

function headerValue(
  headers: Headers | Record<string, string | string[] | undefined>,
  name: string
): string {
  if (typeof (headers as Headers).get === 'function') {
    return (headers as Headers).get(name)?.trim() || '';
  }
  const record = headers as Record<string, string | string[] | undefined>;
  const direct = record[name] ?? record[name.toLowerCase()];
  if (Array.isArray(direct)) return direct[0]?.trim() || '';
  return typeof direct === 'string' ? direct.trim() : '';
}

export function readWhopWebhookHeaders(
  headers: Headers | Record<string, string | string[] | undefined>
): WhopWebhookHeaders {
  return {
    id: headerValue(headers, 'webhook-id'),
    timestamp: headerValue(headers, 'webhook-timestamp'),
    signature: headerValue(headers, 'webhook-signature'),
  };
}

export function requireWhopWebhookSecret(
  secret: string | undefined = process.env.WHOP_WEBHOOK_SECRET
): string {
  const value = secret?.trim() || '';
  if (!value) {
    throw new WhopWebhookConfigError(
      'WHOP_WEBHOOK_SECRET is missing. Add the Whop webhook signing secret (the ws_ value) in Vercel and redeploy.'
    );
  }
  return value;
}

function signaturesMatch(expected: string, actual: string): boolean {
  const expectedBuf = Buffer.from(expected);
  const actualBuf = Buffer.from(actual);
  if (expectedBuf.length !== actualBuf.length) return false;
  return timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Verify a Whop webhook using the Standard Webhooks headers.
 * The HMAC key is the UTF-8 bytes of the whole `ws_...` secret.
 */
export function verifyWhopWebhookSignature({
  payload,
  headers,
  secret,
  nowMs = Date.now(),
  toleranceSeconds = WHOP_WEBHOOK_TOLERANCE_SECONDS,
}: {
  payload: string;
  headers: Headers | Record<string, string | string[] | undefined>;
  secret?: string;
  nowMs?: number;
  toleranceSeconds?: number | null;
}): WhopWebhookHeaders {
  const webhookSecret = requireWhopWebhookSecret(secret);
  const parsed = readWhopWebhookHeaders(headers);

  if (!parsed.id || !parsed.timestamp || !parsed.signature) {
    throw new WhopWebhookSignatureError(
      'Missing Whop webhook signature headers.'
    );
  }

  const timestamp = Number(parsed.timestamp);
  if (!Number.isFinite(timestamp)) {
    throw new WhopWebhookSignatureError('Invalid Whop webhook timestamp.');
  }

  if (toleranceSeconds != null) {
    const ageSeconds = Math.abs(nowMs / 1000 - timestamp);
    if (ageSeconds > toleranceSeconds) {
      throw new WhopWebhookSignatureError(
        'Whop webhook timestamp is outside the allowed window.'
      );
    }
  }

  const signedContent = `${parsed.id}.${parsed.timestamp}.${payload}`;
  const expected = createHmac('sha256', webhookSecret)
    .update(signedContent)
    .digest('base64');

  const candidates = parsed.signature
    .split(' ')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => (part.startsWith('v1,') ? part.slice(3) : part));

  const matched = candidates.some((candidate) =>
    signaturesMatch(expected, candidate)
  );
  if (!matched) {
    throw new WhopWebhookSignatureError('Invalid Whop webhook signature.');
  }

  return parsed;
}

export function signWhopWebhookPayload({
  payload,
  secret,
  id,
  timestamp,
}: {
  payload: string;
  secret: string;
  id: string;
  timestamp: string | number;
}): string {
  const signedContent = `${id}.${timestamp}.${payload}`;
  const digest = createHmac('sha256', secret)
    .update(signedContent)
    .digest('base64');
  return `v1,${digest}`;
}
