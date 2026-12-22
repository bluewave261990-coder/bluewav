'use client';

import { useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import type { EnquiryInput } from '@/lib/validation/contact';

interface EnquiryFormProps {
  defaultType?: EnquiryInput['enquiry_type'];
  defaultInterest?: string;
  source?: string;
}

export function EnquiryForm({
  defaultType = 'general',
  defaultInterest = '',
  source = 'website',
}: EnquiryFormProps) {
  const t = useTranslations('form');
  const common = useTranslations('common');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [interestedIn, setInterestedIn] = useState(defaultInterest);
  const [preferredTiming, setPreferredTiming] = useState('');
  const [message, setMessage] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [websiteHp, setWebsiteHp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus('idle');
    setFeedback('');

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiry_type: defaultType,
          full_name: fullName,
          phone,
          email,
          interested_in: interestedIn,
          preferred_timing: preferredTiming,
          message,
          source,
          consent_given: consentGiven,
          website_hp: websiteHp,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setFeedback(data?.message || t('error'));
        return;
      }

      setStatus('success');
      setFeedback(t('success'));
      setFullName('');
      setPhone('');
      setEmail('');
      setPreferredTiming('');
      setMessage('');
      setConsentGiven(false);
    } catch {
      setStatus('error');
      setFeedback(t('error'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Anti-spam honeypot */}
      <input
        type="text"
        name="website_hp"
        value={websiteHp}
        onChange={(e) => setWebsiteHp(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-name" className="mb-1.5 block text-xs font-medium text-bw-muted">
            {t('fullName')} *
          </label>
          <input
            id="enq-name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-bw-midnight/80 px-4 py-2.5 text-sm text-white placeholder:text-bw-muted/50 focus:border-bw-cyan focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="enq-phone" className="mb-1.5 block text-xs font-medium text-bw-muted">
            {t('phone')} *
          </label>
          <input
            id="enq-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91"
            className="w-full rounded-xl border border-white/15 bg-bw-midnight/80 px-4 py-2.5 text-sm text-white placeholder:text-bw-muted/50 focus:border-bw-cyan focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-email" className="mb-1.5 block text-xs font-medium text-bw-muted">
            {t('email')}
          </label>
          <input
            id="enq-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-bw-midnight/80 px-4 py-2.5 text-sm text-white placeholder:text-bw-muted/50 focus:border-bw-cyan focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="enq-interest" className="mb-1.5 block text-xs font-medium text-bw-muted">
            {t('interestedIn')}
          </label>
          <input
            id="enq-interest"
            value={interestedIn}
            onChange={(e) => setInterestedIn(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-bw-midnight/80 px-4 py-2.5 text-sm text-white placeholder:text-bw-muted/50 focus:border-bw-cyan focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="enq-timing" className="mb-1.5 block text-xs font-medium text-bw-muted">
          {t('preferredTiming')}
        </label>
        <input
          id="enq-timing"
          value={preferredTiming}
          onChange={(e) => setPreferredTiming(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-bw-midnight/80 px-4 py-2.5 text-sm text-white placeholder:text-bw-muted/50 focus:border-bw-cyan focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="enq-msg" className="mb-1.5 block text-xs font-medium text-bw-muted">
          {t('message')}
        </label>
        <textarea
          id="enq-msg"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-bw-midnight/80 px-4 py-2.5 text-sm text-white placeholder:text-bw-muted/50 focus:border-bw-cyan focus:outline-none"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-bw-muted cursor-pointer">
        <input
          type="checkbox"
          required
          checked={consentGiven}
          onChange={(e) => setConsentGiven(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded accent-bw-primary"
        />
        <span>{t('consent')}</span>
      </label>

      {status === 'success' && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {status === 'error' && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-bw-primary px-6 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(0,102,255,0.35)] transition hover:bg-bw-cyan hover:text-bw-midnight disabled:opacity-60 sm:w-auto"
      >
        {submitting ? common('submitting') : common('submit')}
      </button>
    </form>
  );
}
