import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export const dynamic = 'force-dynamic';

// Runs a tiny database read so the free Supabase project counts as active
// and doesn't get paused. Called daily by the Vercel cron in vercel.json.
export async function GET() {
  const { error } = await supabaseAdmin
    .from('events')
    .select('id', { head: true, count: 'exact' })
    .limit(1);
  if (error) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
