import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED', data: [] }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const url = new URL(request.url);
  const status = url.searchParams.get('status');
  const q = url.searchParams.get('q')?.trim();

  let query = supabase
    .from('students')
    .select('id,student_id_code,full_name,mobile_number,email,is_minor,status,admission_date', { count: 'exact' })
    .order('created_at', { ascending: false })
    .limit(100);

  if (status && status !== 'all') query = query.eq('status', status);
  if (q) query = query.or(`full_name.ilike.%${q}%,student_id_code.ilike.%${q}%,mobile_number.ilike.%${q}%`);

  const { data, count, error } = await query;
  if (error) return NextResponse.json({ code: 'DB_ERROR', message: 'Failed to load students.' }, { status: 500 });

  return NextResponse.json({ ok: true, data: data ?? [], count: count ?? 0 });
}
