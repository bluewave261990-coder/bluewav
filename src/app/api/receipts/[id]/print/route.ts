import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN, formatINR, formatTimeIST } from '@/lib/format';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return new NextResponse('Supabase not configured.', { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new NextResponse('Unauthorized', { status: 401 });

  const { data: receipt } = await supabase
    .from('receipts')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (!receipt) return new NextResponse('Receipt not found', { status: 404 });

  const esc = (s: unknown) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Receipt ${esc(receipt.receipt_number)} — Blue Waves Music Studio</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600&display=swap" rel="stylesheet" />
<style>
  body { font-family: 'Inter','Noto Sans Devanagari',sans-serif; color:#080D18; margin:0; padding:32px; background:#f4f7fb; }
  .sheet { max-width:700px; margin:0 auto; background:#fff; border:1px solid #dce5f2; border-radius:16px; padding:36px; }
  .top { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #0066FF; padding-bottom:16px; }
  h1 { margin:0; font-size:22px; color:#06172F; letter-spacing:0.06em; }
  .tag { font-size:11px; color:#0066FF; margin-top:4px; }
  .meta { text-align:right; font-size:12px; }
  .amt { font-size:28px; font-weight:700; color:#0066FF; margin:24px 0; }
  table { width:100%; border-collapse:collapse; font-size:13px; margin-top:16px; }
  td { padding:10px 0; border-bottom:1px solid #edf2f7; }
  .footer { margin-top:32px; font-size:11px; color:#64748b; display:flex; justify-content:space-between; }
  @media print { body { background:#fff; padding:0; } .sheet { border:none; } .no-print { display:none; } }
</style>
</head>
<body>
<div class="sheet">
  <div class="top">
    <div>
      <h1>BLUE WAVES MUSIC STUDIO</h1>
      <div class="tag">Where Music Comes to Life.</div>
    </div>
    <div class="meta">
      <div><strong>Receipt No:</strong> ${esc(receipt.receipt_number)}</div>
      <div><strong>Date:</strong> ${esc(formatDateIN(receipt.issued_at))} ${esc(formatTimeIST(receipt.issued_at))}</div>
    </div>
  </div>
  <div class="amt">${esc(formatINR(receipt.amount, true))}</div>
  <table>
    <tr><td><strong>Received From</strong></td><td style="text-align:right">${esc(receipt.issued_to_name)}</td></tr>
    <tr><td><strong>Payment Mode</strong></td><td style="text-align:right;text-transform:uppercase">${esc(String(receipt.payment_mode).replace(/_/g,' '))}</td></tr>
    <tr><td><strong>Status</strong></td><td style="text-align:right;color:#059669;font-weight:600">FINALIZED &amp; RECORDED</td></tr>
  </table>
  <div class="footer">
    <span>Computer-generated official receipt. Finalized payments are immutable.</span>
    <span>Authorized Signatory</span>
  </div>
  <div class="no-print" style="margin-top:24px;text-align:right">
    <button onclick="window.print()" style="background:#0066FF;color:#fff;border:none;border-radius:999px;padding:10px 22px;font-weight:600;cursor:pointer">Print / Save PDF</button>
  </div>
</div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
