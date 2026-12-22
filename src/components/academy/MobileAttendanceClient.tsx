'use client';

import { useEffect, useState } from 'react';
import { CheckCheck, CloudOff, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';

interface StudentRow {
  id: string;
  student_id_code: string;
  full_name: string;
}

type AttStatus = 'present' | 'absent' | 'late' | 'leave';

const OFFLINE_QUEUE_KEY = 'bw-attendance-offline-queue-v1';

export function MobileAttendanceClient({
  sessionId,
  batchId,
  students,
}: {
  sessionId: string;
  batchId: string;
  students: StudentRow[];
}) {
  const [marks, setMarks] = useState<Record<string, AttStatus>>(() =>
    Object.fromEntries(students.map((s) => [s.id, 'present']))
  );
  const [isOnline, setIsOnline] = useState(true);
  const [queuedCount, setQueuedCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const onUp = () => setIsOnline(true);
    const onDown = () => setIsOnline(false);
    window.addEventListener('online', onUp);
    window.addEventListener('offline', onDown);

    try {
      const q = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
      setQueuedCount(Array.isArray(q) ? q.length : 0);
    } catch {
      setQueuedCount(0);
    }
    return () => {
      window.removeEventListener('online', onUp);
      window.removeEventListener('offline', onDown);
    };
  }, []);

  const markAllPresent = () => {
    setMarks(Object.fromEntries(students.map((s) => [s.id, 'present'])));
  };

  async function saveAttendance() {
    setSaving(true);
    setFeedback(null);
    const payload = {
      session_id: sessionId,
      batch_id: batchId,
      records: students.map((s) => ({
        student_id: s.id,
        status: marks[s.id] || 'present',
        client_mutation_id: crypto.randomUUID(),
      })),
    };

    if (!navigator.onLine) {
      const existing = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
      const next = [...existing, payload];
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(next));
      setQueuedCount(next.length);
      setSaving(false);
      setFeedback({ kind: 'ok', text: 'Offline: attendance saved safely to local draft queue with deduplication IDs.' });
      return;
    }

    try {
      const res = await fetch('/api/academy/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ kind: 'err', text: data?.message || 'Failed to save attendance.' });
        return;
      }
      setFeedback({ kind: 'ok', text: `Attendance saved (${data.savedCount} students).` });
    } catch {
      setFeedback({ kind: 'err', text: 'Network error while saving attendance.' });
    } finally {
      setSaving(false);
    }
  }

  async function flushOfflineQueue() {
    const queue = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
    if (!Array.isArray(queue) || queue.length === 0) return;
    setSaving(true);
    const remaining: unknown[] = [];
    for (const item of queue) {
      try {
        const res = await fetch('/api/academy/attendance', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item),
        });
        if (!res.ok) remaining.push(item);
      } catch {
        remaining.push(item);
      }
    }
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));
    setQueuedCount(remaining.length);
    setSaving(false);
    setFeedback({
      kind: remaining.length === 0 ? 'ok' : 'err',
      text: remaining.length === 0 ? 'Offline attendance queue synced!' : `${remaining.length} draft(s) still pending sync.`,
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={markAllPresent}
          className="inline-flex items-center gap-1.5 rounded-full border border-bw-cyan/40 px-4 py-1.5 text-xs font-semibold text-bw-cyan"
        >
          <CheckCheck className="h-4 w-4" /> Mark All Present
        </button>

        <div className="flex items-center gap-2 text-xs">
          {!isOnline && (
            <span className="inline-flex items-center gap-1 text-amber-400">
              <CloudOff className="h-3.5 w-3.5" /> Offline Mode
            </span>
          )}
          {queuedCount > 0 && isOnline && (
            <button
              type="button"
              onClick={flushOfflineQueue}
              className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1 text-amber-300"
            >
              <RefreshCw className="h-3 w-3" /> Sync {queuedCount} Pending
            </button>
          )}
        </div>
      </div>

      <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-bw-navy/60">
        {students.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
            <div>
              <p className="text-sm font-semibold text-white">{s.full_name}</p>
              <p className="font-mono text-[11px] text-bw-muted">{s.student_id_code}</p>
            </div>
            <div className="flex gap-1.5">
              {([
                ['present', 'P'],
                ['absent', 'A'],
                ['late', 'L'],
                ['leave', 'LV'],
              ] as const).map(([val, short]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setMarks((p) => ({ ...p, [s.id]: val }))}
                  className={`h-9 w-9 rounded-lg text-xs font-bold transition ${
                    marks[s.id] === val
                      ? val === 'present'
                        ? 'bg-emerald-500 text-white'
                        : val === 'absent'
                        ? 'bg-red-500 text-white'
                        : val === 'late'
                        ? 'bg-amber-500 text-black'
                        : 'bg-bw-primary text-white'
                      : 'border border-white/15 text-bw-muted'
                  }`}
                >
                  {short}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${
            feedback.kind === 'ok'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-red-500/30 bg-red-500/10 text-red-300'
          }`}
        >
          {feedback.kind === 'ok' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <button
        type="button"
        disabled={saving || students.length === 0}
        onClick={saveAttendance}
        className="w-full rounded-full bg-bw-primary py-3 text-sm font-semibold text-white hover:bg-bw-cyan hover:text-bw-midnight transition disabled:opacity-50"
      >
        {saving ? 'Saving...' : `Submit Attendance (${students.length} Students)`}
      </button>
    </div>
  );
}
