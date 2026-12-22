import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { facultyCreateSchema } from '@/lib/validation/academy';
import { generateReadableCode } from '@/lib/admissions/workflow';

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED', data: [] }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const { data, error } = await supabase
    .from('faculty')
    .select('id,faculty_code,full_name,phone,email,specialization,employment_type,pay_model,is_active')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ code: 'DB_ERROR' }, { status: 500 });
  return NextResponse.json({ ok: true, data: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = facultyCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data: org } = await supabase.from('organizations').select('id').limit(1).maybeSingle();
  if (!org) return NextResponse.json({ code: 'ORG_MISSING' }, { status: 503 });

  const { data, error } = await supabase
    .from('faculty')
    .insert({
      organization_id: org.id,
      faculty_code: generateReadableCode('FAC'),
      full_name: parsed.data.full_name,
      phone: parsed.data.phone,
      email: parsed.data.email || null,
      qualification: parsed.data.qualification || null,
      specialization: parsed.data.specialization || null,
      experience_years: parsed.data.experience_years ?? null,
      employment_type: parsed.data.employment_type,
      pay_model: parsed.data.pay_model,
      base_salary: parsed.data.base_salary,
      per_class_rate: parsed.data.per_class_rate,
      per_hour_rate: parsed.data.per_hour_rate,
      is_active: true,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ code: 'DB_ERROR', message: 'Could not add faculty member.' }, { status: 500 });
  return NextResponse.json({ ok: true, faculty: data }, { status: 201 });
}
