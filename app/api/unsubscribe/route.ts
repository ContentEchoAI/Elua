import { NextResponse } from 'next/server';
import { unsubscribeByToken } from '@/lib/onboardingDrip';

async function tokenFrom(req: Request): Promise<string> {
  const url = new URL(req.url);
  const fromQuery = url.searchParams.get('token')?.trim() || '';
  if (fromQuery) return fromQuery;
  const contentType = req.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const body = (await req.json().catch(() => null)) as { token?: string } | null;
    return body?.token?.trim() || '';
  }
  const form = await req.formData().catch(() => null);
  const fromForm = form?.get('token');
  return typeof fromForm === 'string' ? fromForm.trim() : '';
}

async function handle(req: Request) {
  try {
    const token = await tokenFrom(req);
    const ok = await unsubscribeByToken(token);
    if (!ok) {
      return NextResponse.json({ error: 'Invalid unsubscribe link.' }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(
      'Unsubscribe failed:',
      error instanceof Error ? error.message : 'unknown error'
    );
    return NextResponse.json({ error: 'Could not unsubscribe.' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  return handle(req);
}

export async function POST(req: Request) {
  return handle(req);
}
