import { NextResponse } from 'next/server';
import { snapshotFromUnknown } from '@/lib/attribution';
import { persistVisitorAttribution } from '@/lib/attributionStore';

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const snapshot = snapshotFromUnknown(body);
  if (!snapshot) {
    return NextResponse.json({ error: 'Invalid attribution' }, { status: 400 });
  }

  await persistVisitorAttribution(snapshot);
  return NextResponse.json({ ok: true });
}
