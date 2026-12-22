import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { buildCsvDocument } from '@/lib/exports/csv';

export async function GET(
  _req: Request,
  context: { params: Promise<{ report: string }> }
) {
  const { report } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  let headers: string[] = [];
  let rows: Array<Array<unknown>> = [];

  if (report === 'students') {
    const { data } = await supabase
      .from('students')
      .select('student_id_code,full_name,mobile_number,status,admission_date')
      .order('created_at', { ascending: false });
    headers = ['Student ID', 'Full Name', 'Mobile', 'Status', 'Admission Date'];
    rows = (data ?? []).map((r) => [r.student_id_code, r.full_name, r.mobile_number, r.status, r.admission_date]);
  } else if (report === 'payments') {
    const { data } = await supabase
      .from('payments')
      .select('payment_date,amount,payment_mode,status,reference_number')
      .order('payment_date', { ascending: false });
    headers = ['Payment Date', 'Amount (INR)', 'Mode', 'Status', 'Reference'];
    rows = (data ?? []).map((r) => [r.payment_date, r.amount, r.payment_mode, r.status, r.reference_number]);
  } else if (report === 'expenses') {
    const { data } = await supabase
      .from('expenses')
      .select('expense_date,division_slug,category,description,amount,payment_mode')
      .order('expense_date', { ascending: false });
    headers = ['Date', 'Division', 'Category', 'Description', 'Amount (INR)', 'Mode'];
    rows = (data ?? []).map((r) => [r.expense_date, r.division_slug, r.category, r.description, r.amount, r.payment_mode]);
  } else if (report === 'equipment') {
    const { data } = await supabase
      .from('equipment')
      .select('asset_code,name,brand,model,condition,availability_status,purchase_cost');
    headers = ['Asset Code', 'Name', 'Brand', 'Model', 'Condition', 'Availability', 'Cost (INR)'];
    rows = (data ?? []).map((r) => [r.asset_code, r.name, r.brand, r.model, r.condition, r.availability_status, r.purchase_cost]);
  } else {
    return NextResponse.json({ code: 'UNKNOWN_REPORT' }, { status: 404 });
  }

  // Log export event for audit trail!
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: `report.export.${report}`,
    entity_type: 'reports',
    summary: `Exported ${report} CSV (${rows.length} rows)`,
  });

  const csv = buildCsvDocument(headers, rows);
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="blue-waves-${report}.csv"`,
    },
  });
}
