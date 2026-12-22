import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { validateBalancedJournal } from '@/lib/accounting/engine';
import { generateReadableCode } from '@/lib/admissions/workflow';

const journalSchema = z.object({
  entry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  voucher_type: z.enum(['journal', 'receipt', 'payment', 'sales', 'purchase', 'credit_note', 'reversal']).default('journal'),
  division_slug: z.enum(['music-academy', 'recording-studio', 'music-production']).optional(),
  description: z.string().trim().min(3).max(400),
  lines: z.array(
    z.object({
      account_id: z.string().uuid(),
      debit: z.number().min(0),
      credit: z.number().min(0),
      narration: z.string().trim().max(300).optional(),
    })
  ).min(2),
});

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const parsed = journalSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const check = validateBalancedJournal(parsed.data.lines);
  if (!check.balanced) {
    return NextResponse.json({ code: 'UNBALANCED_JOURNAL', message: check.error }, { status: 400 });
  }

  const { data: org } = await supabase.from('organizations').select('id').limit(1).maybeSingle();
  if (!org) return NextResponse.json({ code: 'ORG_MISSING' }, { status: 503 });

  const { data: entry, error } = await supabase
    .from('journal_entries')
    .insert({
      organization_id: org.id,
      entry_number: generateReadableCode('BW-JV'),
      entry_date: parsed.data.entry_date,
      voucher_type: parsed.data.voucher_type,
      division_slug: parsed.data.division_slug || null,
      description: parsed.data.description,
      status: 'draft',
    })
    .select('*')
    .single();

  if (error || !entry) return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 });

  const { error: lineErr } = await supabase.from('journal_entry_lines').insert(
    parsed.data.lines.map((l) => ({
      journal_entry_id: entry.id,
      account_id: l.account_id,
      debit: l.debit,
      credit: l.credit,
      narration: l.narration || null,
    }))
  );

  if (lineErr) {
    return NextResponse.json({ code: 'LINE_INSERT_ERROR', message: 'Could not save journal lines.' }, { status: 500 });
  }

  await supabase
    .from('journal_entries')
    .update({ status: 'posted', posted_by: user.id, posted_at: new Date().toISOString() })
    .eq('id', entry.id);

  return NextResponse.json({ ok: true, entry, totals: check }, { status: 201 });
}
