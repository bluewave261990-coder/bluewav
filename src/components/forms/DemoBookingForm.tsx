'use client';

import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { CourseItem } from '@/lib/cms/catalog';

export function DemoBookingForm({ courses }: { courses: CourseItem[] }) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [courseSlug, setCourseSlug] = useState(courses[0]?.slug || '');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('Evening (5:00 PM – 7:00 PM)');
  const [learningMode, setLearningMode] = useState<'offline' | 'online' | 'hybrid'>('offline');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [msg, setMsg] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus('idle');
    const chosen = courses.find((c) => c.slug === courseSlug);

    try {
      const res = await fetch('/api/crm/demos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          phone,
          email,
          course_slug: courseSlug,
          course_name: chosen?.name_en || courseSlug,
          preferred_date: preferredDate,
          preferred_slot: preferredSlot,
          learning_mode: learningMode,
          notes,
          consent_given: consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('err');
        setMsg(data?.message || 'Could not submit demo booking.');
        return;
      }
      setStatus('ok');
      setMsg('Demo class request submitted! Our counsellor will confirm your exact slot shortly.');
      setFullName('');
      setPhone('');
      setEmail('');
      setNotes('');
      setConsent(false);
    } catch {
      setStatus('err');
      setMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls =
    'w-full rounded-xl border border-white/15 bg-bw-midnight px-4 py-2.5 text-sm text-white focus:border-bw-cyan focus:outline-none';
  const labelCls = 'mb-1.5 block text-xs font-medium text-bw-muted';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={labelCls}>Full Name *</label><input required value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputCls} /></div>
        <div><label className={labelCls}>Mobile Number *</label><input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91" className={inputCls} /></div>
        <div><label className={labelCls}>Email (optional)</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} /></div>
        <div>
          <label className={labelCls}>Select Course *</label>
          <select value={courseSlug} onChange={(e) => setCourseSlug(e.target.value)} className={inputCls}>
            {courses.map((c) => <option key={c.slug} value={c.slug}>{c.name_en}</option>)}
          </select>
        </div>
        <div><label className={labelCls}>Preferred Date</label><input type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} className={inputCls} /></div>
        <div>
          <label className={labelCls}>Preferred Time Slot</label>
          <select value={preferredSlot} onChange={(e) => setPreferredSlot(e.target.value)} className={inputCls}>
            <option>Morning (10:00 AM – 12:00 PM)</option>
            <option>Afternoon (2:00 PM – 4:00 PM)</option>
            <option>Evening (5:00 PM – 7:00 PM)</option>
            <option>Late Evening (7:00 PM – 9:00 PM)</option>
          </select>
        </div>
      </div>
      <div>
        <label className={labelCls}>Learning Mode</label>
        <div className="flex gap-2">
          {(['offline', 'online', 'hybrid'] as const).map((m) => (
            <button key={m} type="button" onClick={() => setLearningMode(m)} className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize transition ${learningMode === m ? 'bg-bw-primary text-white' : 'border border-white/15 text-bw-muted'}`}>
              {m}
            </button>
          ))}
        </div>
      </div>
      <div><label className={labelCls}>Notes / Experience</label><textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} /></div>
      <label className="flex items-start gap-2.5 text-xs text-bw-muted">
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-bw-primary" />
        <span>I consent to Blue Waves Music Studio contacting me to schedule this demo class.</span>
      </label>

      {status === 'ok' && <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300"><CheckCircle2 className="h-4 w-4 shrink-0" /><span>{msg}</span></div>}
      {status === 'err' && <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300"><AlertCircle className="h-4 w-4 shrink-0" /><span>{msg}</span></div>}

      <button type="submit" disabled={submitting} className="rounded-full bg-bw-primary px-6 py-3 text-sm font-semibold text-white hover:bg-bw-cyan hover:text-bw-midnight transition disabled:opacity-60">
        {submitting ? 'Submitting...' : 'Request Demo Class'}
      </button>
    </form>
  );
}
