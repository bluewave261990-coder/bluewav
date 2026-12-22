import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { hashResumeToken } from '@/lib/admissions/workflow';

const resumeSchema = z.object({
  application_ref: z.string().trim().min(5).max(40),
  resume_token: z.string().trim().min(16).max(200),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resumeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ code: 'VALIDATION_ERROR', message: 'Enter valid reference and token.' }, { status: 400 });
    }

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED', message: 'Backend not configured yet.' }, { status: 503 });
    }

    const admin = createSupabaseAdminClient();
    const { data: app } = await admin
      .from('admission_applications')
      .select('*')
      .eq('application_ref', parsed.data.application_ref)
      .maybeSingle();

    if (!app || app.status !== 'draft' || !app.resume_token_hash) {
      return NextResponse.json({ code: 'NOT_FOUND', message: 'No editable draft matches those credentials.' }, { status: 404 });
    }

    if (app.resume_token_expires_at && new Date(app.resume_token_expires_at).getTime() < Date.now()) {
      return NextResponse.json({ code: 'TOKEN_EXPIRED', message: 'This draft link has expired. Please start a new application.' }, { status: 410 });
    }

    const candidateHash = hashResumeToken(parsed.data.resume_token);
    const a = Buffer.from(app.resume_token_hash, 'hex');
    const b = Buffer.from(candidateHash, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return NextResponse.json({ code: 'FORBIDDEN', message: 'Invalid resume token.' }, { status: 403 });
    }

    // Never return token hash back to client
    const { resume_token_hash: _omit, ...safeDraft } = app;
    return NextResponse.json({ ok: true, draft: safeDraft });
  } catch {
    return NextResponse.json({ code: 'BAD_REQUEST', message: 'Invalid request payload.' }, { status: 400 });
  }
}
