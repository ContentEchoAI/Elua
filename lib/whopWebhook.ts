import {
  WhopWebhookConfigError,
  WhopWebhookSignatureError,
  verifyWhopWebhookSignature,
} from './whopSignature.ts';
import {
  processWhopEvent,
  type WhopEntitlementDeps,
  type WhopEventResult,
} from './whopEntitlements.ts';

export type WhopWebhookResponse = {
  status: number;
  body: Record<string, unknown>;
};

export async function handleWhopWebhookRequest({
  payload,
  headers,
  deps,
  secret = process.env.WHOP_WEBHOOK_SECRET,
  nowMs = Date.now(),
  toleranceSeconds,
}: {
  payload: string;
  headers: Headers | Record<string, string | string[] | undefined>;
  deps: WhopEntitlementDeps;
  secret?: string;
  nowMs?: number;
  toleranceSeconds?: number | null;
}): Promise<WhopWebhookResponse> {
  let verified;
  try {
    verified = verifyWhopWebhookSignature({
      payload,
      headers,
      secret,
      nowMs,
      toleranceSeconds,
    });
  } catch (error) {
    if (error instanceof WhopWebhookConfigError) {
      return { status: 500, body: { error: error.message } };
    }
    if (error instanceof WhopWebhookSignatureError) {
      return { status: 401, body: { error: error.message } };
    }
    throw error;
  }

  let event: Record<string, unknown>;
  try {
    const parsed = JSON.parse(payload) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { status: 400, body: { error: 'Webhook payload must be a JSON object.' } };
    }
    event = parsed as Record<string, unknown>;
  } catch {
    return { status: 400, body: { error: 'Webhook payload is not valid JSON.' } };
  }

  try {
    const result: WhopEventResult = await processWhopEvent(
      event,
      verified.id,
      deps
    );
    return {
      status: 200,
      body: { ok: true, ...result },
    };
  } catch (error) {
    console.error('Whop webhook processing failed:', error);
    return {
      status: 500,
      body: { error: 'Failed to process Whop webhook.' },
    };
  }
}
