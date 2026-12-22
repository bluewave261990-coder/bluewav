import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN } from '@/lib/format';

export async function GET(
  _req: Request,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const { type, id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return new NextResponse('Supabase not configured.', { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new NextResponse('Unauthorized', { status: 401 });

  const esc = (s: unknown) =>
    String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  if (type === 'certificate') {
    const { data: cert } = await supabase.from('certificates').select('*').eq('id', id).maybeSingle();
    if (!cert) return new NextResponse('Certificate not found', { status: 404 });
    const verifyUrl = `${baseUrl}/verify/certificate/${cert.verification_code}`;

    return new NextResponse(
      `<!doctype html><html><head><meta charset="utf-8"><title>${esc(cert.certificate_number)}</title>
      <style>body{font-family:Georgia,serif;background:#080D18;margin:0;padding:40px;color:#06172F}
      .frame{max-width:860px;margin:0 auto;background:#fff;border:10px solid #06172F;outline:3px solid #00D4FF;outline-offset:-18px;padding:64px;text-align:center}
      .brand{letter-spacing:.22em;color:#0066FF;font-family:sans-serif;font-weight:700;font-size:13px}
      h1{font-size:38px;margin:14px 0 8px} .name{font-size:34px;color:#0066FF;margin:24px 0;border-bottom:2px solid #00D4FF;display:inline-block;padding:0 24px 8px}
      .foot{margin-top:44px;display:flex;justify-content:space-between;font-family:sans-serif;font-size:11px;color:#475569;text-align:left}
      @media print{body{background:#fff;padding:0}.no-print{display:none}}</style></head>
      <body><div class="frame">
      <div class="brand">BLUE WAVES MUSIC STUDIO · WHERE MUSIC COMES TO LIFE</div>
      <h1>Certificate of ${esc(String(cert.certificate_type).replace(/_/g, ' '))}</h1>
      <p>This proudly certifies that</p>
      <div class="name">${esc(cert.holder_name)}</div>
      <p style="font-size:18px;margin-top:16px">${esc(cert.title)}</p>
      <p style="font-size:12px;color:#64748b">Status: <strong>${esc(String(cert.status).toUpperCase())}</strong> · Issued: ${esc(formatDateIN(cert.issue_date))}</p>
      <div class="foot"><div><div><strong>Certificate No:</strong> ${esc(cert.certificate_number)}</div><div><strong>Verify:</strong> ${esc(verifyUrl)}</div></div><div style="text-align:right"><div>_____________________</div><div>Authorized Signatory</div></div></div>
      <div class="no-print" style="margin-top:28px"><button onclick="window.print()" style="background:#0066FF;color:#fff;border:none;border-radius:999px;padding:10px 24px;cursor:pointer">Print / Save PDF</button></div>
      </div></body></html>`,
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  if (type === 'id-card') {
    const { data: card } = await supabase.from('student_id_cards').select('*').eq('id', id).maybeSingle();
    if (!card) return new NextResponse('ID Card not found', { status: 404 });
    const verifyUrl = `${baseUrl}/verify/id-card/${card.verification_code}`;

    return new NextResponse(
      `<!doctype html><html><head><meta charset="utf-8"><title>${esc(card.card_number)}</title>
      <style>body{font-family:sans-serif;background:#f4f7fb;padding:40px}
      .card{width:340px;margin:0 auto;background:linear-gradient(155deg,#06172F,#080D18);color:#fff;border-radius:20px;padding:24px;border:2px solid #00D4FF}
      .id{font-family:monospace;color:#00D4FF;font-size:15px;font-weight:700}
      @media print{body{background:#fff;padding:0}.no-print{display:none}}</style></head>
      <body><div class="card">
      <div style="font-size:11px;letter-spacing:.2em;color:#00D4FF">BLUE WAVES MUSIC STUDIO</div>
      <h2 style="margin:12px 0 4px">${esc(card.holder_name)}</h2>
      <div class="id">${esc(card.student_id_code)}</div>
      <p style="font-size:12px;color:#cbd5e1;margin-top:16px">Course: ${esc(card.course_label || '—')}<br/>Batch: ${esc(card.batch_label || '—')}<br/>Valid Until: ${esc(formatDateIN(card.valid_until))}</p>
      <p style="font-size:10px;color:#94a3b8;word-break:break-all">Verify QR URL: ${esc(verifyUrl)}</p>
      </div><div class="no-print" style="text-align:center;margin-top:18px"><button onclick="window.print()" style="background:#0066FF;color:#fff;border:none;border-radius:999px;padding:10px 22px;cursor:pointer">Print ID Card</button></div></body></html>`,
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  return new NextResponse('Unsupported credential type', { status: 400 });
}
