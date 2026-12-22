'use client';

import { useState, type FormEvent } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function ResumeAdmissionPage() {
  const [refCode, setRefCode] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<Record<string, unknown> | null>(null);

  async function handleResume(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setDraft(null);
    try {
      const res = await fetch('/api/admissions/resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ application_ref: refCode, resume_token: token }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || 'Could not locate draft.');
        return;
      }
      setDraft(data.draft);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Secure Draft Recovery"
        title="Resume Incomplete Application"
        description="Enter your Application Reference Number and the private Resume Token issued when you clicked Save Draft."
      />
      <section className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="bw-card rounded-3xl p-8">
          <form onSubmit={handleResume} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-bw-muted">Application Reference *</label>
              <input required value={refCode} onChange={(e) => setRefCode(e.target.value)} placeholder="APP-2026-123456" className="w-full rounded-xl border border-white/15 bg-bw-midnight px-4 py-2.5 text-sm font-mono text-white focus:border-bw-cyan focus:outline-none" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-bw-muted">Secure Resume Token *</label>
              <input required value={token} onChange={(e) => setToken(e.target.value)} className="w-full rounded-xl border border-white/15 bg-bw-midnight px-4 py-2.5 text-sm font-mono text-white focus:border-bw-cyan focus:outline-none" />
            </div>
            {error && (
              <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <button type="submit" disabled={loading} className="w-full rounded-full bg-bw-primary py-3 text-sm font-semibold text-white">
              {loading ? 'Verifying...' : 'Verify & Load Draft'}
            </button>
          </form>

          {draft && (
            <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200 space-y-1">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4" /> Draft Verified: {String(draft.application_ref)}
              </div>
              <p>Applicant: {String(draft.full_name || '—')}</p>
              <p>Status: {String(draft.status)}</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
