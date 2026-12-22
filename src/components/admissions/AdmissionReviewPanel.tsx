'use client';

import { useState } from 'react';
import { useRouter } from '@/i18n/routing';
import {
  ADMISSION_STATUS_LABELS,
  ALLOWED_ADMISSION_TRANSITIONS,
  type AdmissionStatus,
} from '@/lib/admissions/workflow';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export function AdmissionReviewPanel({
  applicationId,
  currentStatus,
  defaultCourseFee,
  defaultBatch,
  defaultFaculty,
}: {
  applicationId: string;
  currentStatus: AdmissionStatus;
  defaultCourseFee: number;
  defaultBatch: string;
  defaultFaculty: string;
}) {
  const router = useRouter();
  const nextOptions = ALLOWED_ADMISSION_TRANSITIONS[currentStatus] ?? [];
  const [target, setTarget] = useState<AdmissionStatus | ''>(nextOptions[0] || '');
  const [reason, setReason] = useState('');
  const [batch, setBatch] = useState(defaultBatch);
  const [faculty, setFaculty] = useState(defaultFaculty);
  const [courseFee, setCourseFee] = useState(String(defaultCourseFee));
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function applyTransition() {
    if (!target) return;
    setLoading(true);
    setMsg('');
    setErr('');
    try {
      const res = await fetch(`/api/admissions/${applicationId}/transition`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to_status: target,
          reason: reason || undefined,
          assigned_batch_label: batch || undefined,
          assigned_faculty_label: faculty || undefined,
          course_fee_amount: Number(courseFee) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data?.message || 'Transition failed.');
        return;
      }
      setMsg(
        data.generated_student_code
          ? `Status updated! Unique Student ID Generated: ${data.generated_student_code}`
          : `Status updated to ${ADMISSION_STATUS_LABELS[target]}.`
      );
      setReason('');
      router.refresh();
    } catch {
      setErr('Network error.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-6 space-y-4">
      <h2 className="font-display text-lg font-bold">Workflow Decision</h2>
      <p className="text-xs opacity-70">
        Current Status: <strong className="text-bw-primary">{ADMISSION_STATUS_LABELS[currentStatus]}</strong>
      </p>

      {nextOptions.length === 0 ? (
        <p className="text-xs opacity-70">No further transitions available (terminal state).</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs opacity-70">Next Status</label>
              <select
                value={target}
                onChange={(e) => setTarget(e.target.value as AdmissionStatus)}
                className="w-full rounded-lg border border-current/15 bg-transparent px-3 py-2 text-sm"
              >
                {nextOptions.map((opt) => (
                  <option key={opt} value={opt} className="text-black">
                    {ADMISSION_STATUS_LABELS[opt]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs opacity-70">Course Fee Override (INR)</label>
              <input
                type="number"
                min={0}
                value={courseFee}
                onChange={(e) => setCourseFee(e.target.value)}
                className="w-full rounded-lg border border-current/15 bg-transparent px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs opacity-70">Assign Batch</label>
              <input value={batch} onChange={(e) => setBatch(e.target.value)} className="w-full rounded-lg border border-current/15 bg-transparent px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs opacity-70">Assign Faculty</label>
              <input value={faculty} onChange={(e) => setFaculty(e.target.value)} className="w-full rounded-lg border border-current/15 bg-transparent px-3 py-2 text-sm" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs opacity-70">Decision Note / Reason (recorded in history)</label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Counselling completed; fees verified"
              className="w-full rounded-lg border border-current/15 bg-transparent px-3 py-2 text-sm"
            />
          </div>

          {msg && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-500">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{msg}</span>
            </div>
          )}
          {err && (
            <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{err}</span>
            </div>
          )}

          <button
            type="button"
            disabled={loading || !target}
            onClick={applyTransition}
            className="rounded-full bg-bw-primary px-6 py-2.5 text-xs font-semibold text-white hover:bg-bw-cyan hover:text-bw-midnight transition disabled:opacity-50"
          >
            {loading ? 'Updating...' : target === 'student_id_generated' ? 'Generate Unique Student ID' : 'Apply Status Transition'}
          </button>
        </>
      )}
    </div>
  );
}
