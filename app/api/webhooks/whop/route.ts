import { NextResponse } from 'next/server';
import { handleWhopWebhookRequest } from '@/lib/whopWebhook';
import { createWhopRuntimeDeps } from '@/lib/whopRuntime';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const payload = await req.text();
  const result = await handleWhopWebhookRequest({
    payload,
    headers: req.headers,
    deps: createWhopRuntimeDeps(),
  });
  return NextResponse.json(result.body, { status: result.status });
}
