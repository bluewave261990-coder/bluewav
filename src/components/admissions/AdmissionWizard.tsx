'use client';

import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileUp,
  Printer,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { CourseItem } from '@/lib/cms/catalog';
import { calculateAgeIST, formatINR } from '@/lib/format';
import { ALLOWED_DOC_MIME_TYPES, MAX_DOC_FILE_BYTES } from '@/lib/validation/admission';
import { Link } from '@/i18n/routing';

interface DocMeta {
  document_type: 'student_photo' | 'music_certificate' | 'guardian_consent' | 'optional_id' | 'other';
  file_name: string;
  mime_type: (typeof ALLOWED_DOC_MIME_TYPES)[number];
  file_size_bytes: number;
}

const STEPS = [
  { id: 0, num: '1', label: 'Student' },
  { id: 1, num: '2', label: 'Course' },
  { id: 2, num: '3', label: 'Confirm' },
] as const;

const CLASS_OPTIONS = [
  'Class 1–3',
  'Class 4–5',
  'Class 6–8',
  'Class 9–10',
  'Class 11–12',
  'College / Senior',
  'Working / Adult',
] as const;

const TIMING_OPTIONS = [
  'Morning (8–11 AM)',
  'Afternoon (12–4 PM)',
  'Evening (4–8 PM)',
  'Weekend Batch',
] as const;

export function AdmissionWizard({
  courses,
  initialEnquiryId,
  initialName,
  initialPhone,
  initialEmail,
}: {
  courses: CourseItem[];
  initialEnquiryId?: string;
  initialName?: string;
  initialPhone?: string;
  initialEmail?: string;
}) {
  const [step, setStep] = useState(0);
  const [showOptional, setShowOptional] = useState(false);
  const [applicationId, setApplicationId] = useState<string | undefined>();
  const [resumeToken, setResumeToken] = useState<string | undefined>();
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [duplicateFlagged, setDuplicateFlagged] = useState(false);

  // Step 1 — Student & Parent (shown only if age < 18)
  const [fullName, setFullName] = useState(initialName || '');
  const [dob, setDob] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [mobile, setMobile] = useState(initialPhone || '');
  const [email, setEmail] = useState(initialEmail || '');
  const [city, setCity] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianRel, setGuardianRel] = useState('Father');
  const [guardianMobile, setGuardianMobile] = useState('');

  // Step 2 — Course & Timing (+ collapsible optional extras)
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [courseLevel, setCourseLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [learningMode, setLearningMode] = useState<'online' | 'offline' | 'hybrid'>('offline');
  const [classFormat, setClassFormat] = useState<'group' | 'personal'>('group');
  const [preferredTiming, setPreferredTiming] = useState('');
  const [school, setSchool] = useState('');
  const [prevTraining, setPrevTraining] = useState('');
  const [documents, setDocuments] = useState<DocMeta[]>([]);
  const [docTypeSelect, setDocTypeSelect] = useState<DocMeta['document_type']>('student_photo');

  // Step 3 — Fees Preference & Simple Confirmation
  const [installmentPref, setInstallmentPref] = useState<'full' | 'quarterly' | 'monthly' | 'custom'>('monthly');
  const [paymentPref, setPaymentPref] = useState<'online' | 'upi' | 'cash' | 'card' | 'bank_transfer' | 'cheque'>('upi');
  const [scholarshipRequest, setScholarshipRequest] = useState(false);
  const [serverFees, setServerFees] = useState<{
    course_fee_amount: number;
    total_payable_amount: number;
    initial_payment_amount: number;
    remaining_balance_amount: number;
  } | null>(null);

  const [cAccuracy, setCAccuracy] = useState(false);
  const [cRules, setCRules] = useState(false);
  const [cPrivacy, setCPrivacy] = useState(false);
  const [cTerms, setCTerms] = useState(false);
  const [cGuardian, setCGuardian] = useState(false);
  const [cMediaOpt, setCMediaOpt] = useState(false);
  const [ackName, setAckName] = useState('');

  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const calculatedAge = useMemo(() => (dob ? calculateAgeIST(dob) : null), [dob]);
  const isMinor = calculatedAge !== null && calculatedAge < 18;

  const selectedCourseObjects = useMemo(
    () =>
      courses
        .filter((c) => selectedSlugs.includes(c.slug))
        .map((c) => ({ slug: c.slug, name: c.name_en, course_code: c.course_code })),
    [courses, selectedSlugs]
  );

  const toggleCourse = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : prev.length < 6 ? [...prev, slug] : prev
    );
  };

  const handleFilePick = (file: File | undefined) => {
    if (!file) return;
    setError('');
    if (!(ALLOWED_DOC_MIME_TYPES as readonly string[]).includes(file.type)) {
      setError('Only JPG, PNG, WebP, or PDF files are allowed.');
      return;
    }
    if (file.size > MAX_DOC_FILE_BYTES) {
      setError('File must be 10 MB or smaller.');
      return;
    }
    setDocuments((prev) => [
      ...prev,
      {
        document_type: docTypeSelect,
        file_name: file.name,
        mime_type: file.type as DocMeta['mime_type'],
        file_size_bytes: file.size,
      },
    ]);
  };

  const buildPayload = () => ({
    application_id: applicationId,
    resume_token: resumeToken,
    enquiry_id: initialEnquiryId || null,
    full_name: fullName,
    date_of_birth: dob,
    gender: '',
    mobile_number: mobile,
    alternate_mobile: '',
    email,
    address_line: '',
    city,
    state: '',
    pin_code: '',
    country: 'India',
    guardian_name: isMinor ? guardianName : '',
    guardian_relationship: isMinor ? guardianRel : '',
    guardian_mobile: isMinor ? guardianMobile : '',
    guardian_alternate_mobile: '',
    guardian_email: '',
    emergency_contact: '',
    school_or_college: school,
    qualification: studentClass,
    occupation: '',
    previous_training: prevTraining,
    previous_experience: '',
    existing_instruments: '',
    learning_objectives: '',
    selected_courses: selectedCourseObjects,
    course_level: courseLevel,
    course_duration: '',
    learning_mode: learningMode,
    class_format: classFormat,
    preferred_faculty: '',
    preferred_batch: '',
    preferred_days: '',
    preferred_timing: preferredTiming,
    expected_joining_date: '',
    documents,
    installment_preference: installmentPref,
    payment_method_preference: paymentPref,
    scholarship_request: scholarshipRequest,
    consent_accuracy: cAccuracy,
    consent_academy_rules: cRules,
    consent_privacy_policy: cPrivacy,
    consent_terms: cTerms,
    consent_guardian_minor: isMinor ? cGuardian : false,
    consent_media_publication_optional: cMediaOpt,
    acknowledgement_name: ackName || (isMinor ? guardianName : fullName),
  });

  function validateStepAndNext() {
    setError('');
    if (step === 0) {
      if (fullName.trim().length < 2) {
        setError('Please enter student full name.');
        return;
      }
      if (!dob) {
        setError('Please select date of birth.');
        return;
      }
      if (mobile.replace(/\D/g, '').length < 8) {
        setError('Please enter a valid mobile number.');
        return;
      }
      if (isMinor && (guardianName.trim().length < 2 || guardianMobile.replace(/\D/g, '').length < 8)) {
        setError('For students under 18, please enter parent name and parent mobile number.');
        return;
      }
    }
    if (step === 1 && selectedSlugs.length === 0) {
      setError('Please select at least 1 course to continue.');
      return;
    }
    if (step === 1 && !ackName) {
      setAckName(isMinor ? guardianName || fullName : fullName);
    }
    setStep((s) => Math.min(2, s + 1));
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveDraft() {
    setSaving(true);
    setError('');
    setInfoMsg('');
    try {
      const res = await fetch('/api/admissions/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload()),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || 'Could not save draft.');
        return;
      }
      setApplicationId(data.application_id);
      if (data.resume_token) setResumeToken(data.resume_token);
      if (data.fees) setServerFees(data.fees);
      setInfoMsg(`Draft saved! Reference: ${data.application_ref}`);
    } catch {
      setError('Network error while saving draft.');
    } finally {
      setSaving(false);
    }
  }

  async function submitApplication() {
    setSubmitting(true);
    setError('');
    setInfoMsg('');
    try {
      const res = await fetch('/api/admissions/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload()),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstFieldErr = data?.fieldErrors
          ? Object.values(data.fieldErrors).flat().find(Boolean)
          : undefined;
        setError(String(firstFieldErr || data?.message || 'Please check required fields.'));
        return;
      }
      setSubmittedRef(data.application_ref);
      setDuplicateFlagged(Boolean(data.duplicate_flagged));
      if (data.fees) setServerFees(data.fees);
    } catch {
      setError('Could not submit application right now.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls =
    'w-full rounded-xl border border-white/15 bg-bw-midnight px-4 py-3 text-sm text-white placeholder:text-bw-muted/50 focus:border-bw-cyan focus:outline-none';
  const labelCls = 'mb-1.5 block text-xs font-semibold text-white/90';

  if (submittedRef) {
    return (
      <div className="bw-card rounded-3xl p-6 sm:p-10 space-y-6 print:border-black print:bg-white print:text-black">
        <div className="flex items-center gap-3 text-emerald-400">
          <CheckCircle2 className="h-9 w-9 shrink-0" />
          <div>
            <h2 className="font-display text-2xl font-bold text-white print:text-black">
              Admission Form Submitted!
            </h2>
            <p className="text-xs text-bw-muted">
              Reference No:{' '}
              <span className="font-mono text-sm font-bold text-bw-cyan">{submittedRef}</span>
            </p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-bw-muted print:text-black">
          Thank you, <strong className="text-white">{fullName}</strong>! Our academy team will review your
          application and contact you shortly to confirm your batch, schedule, and fees.
        </p>

        {duplicateFlagged && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
            Note: A similar application was already received earlier — our team will verify before approving.
          </div>
        )}

        {serverFees && serverFees.total_payable_amount > 0 && (
          <div className="rounded-2xl border border-bw-cyan/25 bg-bw-navy/60 p-4 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-bw-cyan">Estimated Fees</p>
            <p className="mt-1 font-bold text-white tabular-nums">
              {formatINR(serverFees.total_payable_amount)}
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold text-white hover:border-bw-cyan"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
          <Link
            href="/"
            className="rounded-full bg-bw-primary px-6 py-2.5 text-xs font-semibold text-white"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Simple 3-Step Progress Bar */}
      <div className="bw-card rounded-2xl p-3 sm:p-4">
        <div className="grid grid-cols-3 gap-2">
          {STEPS.map((s) => {
            const active = s.id === step;
            const done = s.id < step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (s.id <= step) setStep(s.id);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-2 text-xs font-bold transition ${
                  active
                    ? 'bg-gradient-to-r from-bw-primary to-[#0099ff] text-white shadow-[0_0_20px_rgba(0,102,255,0.4)]'
                    : done
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-white/[0.04] text-bw-muted border border-white/10'
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                    active ? 'bg-white/25' : done ? 'bg-emerald-500/30' : 'bg-white/10'
                  }`}
                >
                  {done ? '✓' : s.num}
                </span>
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Card */}
      <div className="bw-card rounded-3xl p-5 sm:p-8 space-y-5">
        {/* STEP 1 — Student & Parent */}
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Student Details</h2>
              <p className="mt-1 text-xs text-bw-muted">Just the basics — takes 20 seconds!</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Student Full Name *</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter full name"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>
                  Date of Birth *{' '}
                  {calculatedAge !== null && (
                    <span className="ml-1 rounded-full bg-bw-cyan/15 px-2 py-0.5 text-[10px] font-semibold text-bw-cyan">
                      Age {calculatedAge}
                    </span>
                  )}
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>School Class / Category (optional)</label>
              <div className="flex flex-wrap gap-2">
                {CLASS_OPTIONS.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setStudentClass(studentClass === cls ? '' : cls)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      studentClass === cls
                        ? 'bg-bw-cyan text-bw-midnight font-bold'
                        : 'border border-white/15 bg-bw-midnight text-white/85 hover:border-bw-cyan/50'
                    }`}
                  >
                    {cls}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Mobile / WhatsApp Number *</label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>City (optional)</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Your city"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Email (optional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className={inputCls}
              />
            </div>

            {/* Parent / Guardian Auto-Shows ONLY for minors (<18) */}
            {isMinor && (
              <div className="rounded-2xl border border-bw-cyan/30 bg-bw-primary/10 p-4 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-bw-cyan">
                  <ShieldCheck className="h-4 w-4" />
                  Parent / Guardian Details (Required for Age under 18)
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Parent / Guardian Name *</label>
                    <input
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="Mother / Father name"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Parent Mobile *</label>
                    <input
                      type="tel"
                      value={guardianMobile}
                      onChange={(e) => setGuardianMobile(e.target.value)}
                      placeholder="Parent phone number"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(['Father', 'Mother', 'Guardian'] as const).map((rel) => (
                    <button
                      key={rel}
                      type="button"
                      onClick={() => setGuardianRel(rel)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        guardianRel === rel
                          ? 'bg-bw-primary text-white'
                          : 'border border-white/20 text-bw-muted hover:text-white'
                      }`}
                    >
                      {rel}
                    </button>
                  ))}
                  {mobile && (
                    <button
                      type="button"
                      onClick={() => setGuardianMobile(mobile)}
                      className="ml-auto text-[11px] font-semibold text-bw-cyan hover:underline"
                    >
                      Same as above mobile
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 2 — Course & Timing */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Choose Course &amp; Timing</h2>
              <p className="mt-1 text-xs text-bw-muted">
                Tap to select 1 or more classes ({selectedSlugs.length} selected)
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {courses.map((c) => {
                const picked = selectedSlugs.includes(c.slug);
                return (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => toggleCourse(c.slug)}
                    className={`rounded-full px-3.5 py-2 text-xs font-semibold transition active:scale-95 ${
                      picked
                        ? 'bg-gradient-to-r from-bw-primary to-bw-cyan text-bw-midnight shadow-[0_0_16px_rgba(0,180,255,0.4)]'
                        : 'border border-white/15 bg-bw-midnight text-white/90 hover:border-bw-cyan/50'
                    }`}
                  >
                    {picked ? '✓ ' : ''}
                    {c.name_en}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls}>Learning Mode</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['offline', 'online', 'hybrid'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setLearningMode(m)}
                      className={`rounded-xl py-2 text-xs font-semibold capitalize transition ${
                        learningMode === m
                          ? 'bg-bw-primary text-white'
                          : 'border border-white/15 bg-bw-midnight text-bw-muted'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={labelCls}>Class Type</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['group', 'personal'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setClassFormat(f)}
                      className={`rounded-xl py-2 text-xs font-semibold capitalize transition ${
                        classFormat === f
                          ? 'bg-bw-primary text-white'
                          : 'border border-white/15 bg-bw-midnight text-bw-muted'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={labelCls}>Level</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['beginner', 'intermediate', 'advanced'] as const).map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setCourseLevel(lv)}
                      className={`rounded-xl py-2 text-[11px] font-semibold capitalize transition ${
                        courseLevel === lv
                          ? 'bg-bw-primary text-white'
                          : 'border border-white/15 bg-bw-midnight text-bw-muted'
                      }`}
                    >
                      {lv === 'intermediate' ? 'Mid' : lv}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className={labelCls}>Preferred Timing (optional)</label>
              <div className="flex flex-wrap gap-2">
                {TIMING_OPTIONS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPreferredTiming(preferredTiming === t ? '' : t)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      preferredTiming === t
                        ? 'bg-bw-cyan text-bw-midnight font-bold'
                        : 'border border-white/15 bg-bw-midnight text-white/85'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Collapsible Optional Extras — keeps the form clean & stress-free */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02]">
              <button
                type="button"
                onClick={() => setShowOptional((v) => !v)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-bw-cyan"
              >
                <span>+ Optional Details (School, Experience, Photo Upload)</span>
                <ChevronDown className={`h-4 w-4 transition ${showOptional ? 'rotate-180' : ''}`} />
              </button>
              {showOptional && (
                <div className="space-y-4 border-t border-white/10 p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>School / College Name</label>
                      <input
                        value={school}
                        onChange={(e) => setSchool(e.target.value)}
                        placeholder="Optional"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Previous Music Training</label>
                      <input
                        value={prevTraining}
                        onChange={(e) => setPrevTraining(e.target.value)}
                        placeholder="e.g., None / 1 year guitar"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Upload Photo or Certificate (Optional, JPG/PNG/PDF)</label>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={docTypeSelect}
                        onChange={(e) => setDocTypeSelect(e.target.value as DocMeta['document_type'])}
                        className="rounded-xl border border-white/15 bg-bw-midnight px-3 py-2 text-xs text-white"
                      >
                        <option value="student_photo">Student Photo</option>
                        <option value="music_certificate">Music Certificate</option>
                        <option value="other">Other Document</option>
                      </select>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-bw-cyan/40 bg-bw-primary/10 px-4 py-2 text-xs font-semibold text-bw-cyan">
                        <FileUp className="h-4 w-4" />
                        Choose File
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,.pdf"
                          className="hidden"
                          onChange={(e) => handleFilePick(e.target.files?.[0])}
                        />
                      </label>
                    </div>
                    {documents.length > 0 && (
                      <ul className="mt-2 space-y-1.5">
                        {documents.map((doc, idx) => (
                          <li
                            key={`${doc.file_name}-${idx}`}
                            className="flex items-center justify-between rounded-lg bg-bw-midnight px-3 py-1.5 text-xs"
                          >
                            <span className="truncate text-white">{doc.file_name}</span>
                            <button
                              type="button"
                              onClick={() => setDocuments((p) => p.filter((_, i) => i !== idx))}
                              className="text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 3 — Quick Summary & Submit */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Review &amp; Submit</h2>
              <p className="mt-1 text-xs text-bw-muted">Check your details and tick the boxes below.</p>
            </div>

            <div className="rounded-2xl border border-bw-cyan/25 bg-bw-navy/60 p-4 space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <span className="text-bw-muted">Student</span>
                <span className="font-semibold text-white">
                  {fullName} {calculatedAge !== null ? `(${calculatedAge} yrs)` : ''} {studentClass ? `· ${studentClass}` : ''}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-bw-muted">Mobile</span>
                <span className="font-semibold text-white">{mobile}</span>
              </div>
              {isMinor && (
                <div className="flex justify-between gap-3">
                  <span className="text-bw-muted">Parent</span>
                  <span className="font-semibold text-white">
                    {guardianName} ({guardianRel}) · {guardianMobile}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <span className="text-bw-muted">Course(s)</span>
                <span className="font-semibold text-bw-cyan text-right">
                  {selectedCourseObjects.map((c) => c.name).join(', ')}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-bw-muted">Class</span>
                <span className="font-semibold text-white capitalize">
                  {learningMode} · {classFormat} · {courseLevel}
                  {preferredTiming ? ` · ${preferredTiming}` : ''}
                </span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Preferred Fee Plan</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['monthly', 'quarterly', 'full'] as const).map((plan) => (
                    <button
                      key={plan}
                      type="button"
                      onClick={() => setInstallmentPref(plan)}
                      className={`rounded-xl py-2 text-xs font-semibold capitalize ${
                        installmentPref === plan
                          ? 'bg-bw-primary text-white'
                          : 'border border-white/15 bg-bw-midnight text-bw-muted'
                      }`}
                    >
                      {plan}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className={labelCls}>Payment Mode</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['upi', 'cash', 'online'] as const).map((pm) => (
                    <button
                      key={pm}
                      type="button"
                      onClick={() => setPaymentPref(pm)}
                      className={`rounded-xl py-2 text-xs font-semibold uppercase ${
                        paymentPref === pm
                          ? 'bg-bw-primary text-white'
                          : 'border border-white/15 bg-bw-midnight text-bw-muted'
                      }`}
                    >
                      {pm}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-bw-muted cursor-pointer">
              <input
                type="checkbox"
                checked={scholarshipRequest}
                onChange={(e) => setScholarshipRequest(e.target.checked)}
                className="h-4 w-4 accent-bw-primary"
              />
              Request scholarship / fee guidance during counselling (optional)
            </label>

            <div className="space-y-2.5 rounded-2xl border border-white/10 bg-bw-midnight/60 p-4 text-xs">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cAccuracy}
                  onChange={(e) => setCAccuracy(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-bw-primary"
                />
                <span>The information I entered above is correct. *</span>
              </label>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cRules}
                  onChange={(e) => setCRules(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-bw-primary"
                />
                <span>I agree to Blue Waves Music Academy rules. *</span>
              </label>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cPrivacy}
                  onChange={(e) => setCPrivacy(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-bw-primary"
                />
                <span>
                  I accept the{' '}
                  <Link href="/privacy-policy" className="text-bw-cyan underline">
                    Privacy Policy
                  </Link>
                  . *
                </span>
              </label>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cTerms}
                  onChange={(e) => setCTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-bw-primary"
                />
                <span>
                  I accept the{' '}
                  <Link href="/terms" className="text-bw-cyan underline">
                    Terms &amp; Conditions
                  </Link>
                  . *
                </span>
              </label>
              {isMinor && (
                <label className="flex items-start gap-2.5 rounded-xl border border-bw-cyan/30 bg-bw-primary/10 p-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cGuardian}
                    onChange={(e) => setCGuardian(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-bw-primary"
                  />
                  <span className="text-white">
                    <strong>Parent / Guardian Consent *:</strong> I am the parent/guardian of this student (under 18) and approve their admission.
                  </span>
                </label>
              )}
              <label className="flex items-start gap-2.5 cursor-pointer text-bw-muted">
                <input
                  type="checkbox"
                  checked={cMediaOpt}
                  onChange={(e) => setCMediaOpt(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-bw-primary"
                />
                <span>(Optional) Allow class/performance photos &amp; videos on studio showcase.</span>
              </label>
            </div>

            <div>
              <label className={labelCls}>
                Type Name to Confirm ({isMinor ? 'Parent / Guardian' : 'Student'}) *
              </label>
              <input
                value={ackName}
                onChange={(e) => setAckName(e.target.value)}
                placeholder={isMinor ? guardianName || 'Parent full name' : fullName || 'Full name'}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {infoMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{infoMsg}</span>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep((s) => s - 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2.5 text-xs font-semibold text-white hover:border-bw-cyan"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            )}
            <button
              type="button"
              onClick={saveDraft}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2.5 text-xs text-bw-muted hover:text-white disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Draft'}
            </button>
          </div>

          {step < 2 ? (
            <button
              type="button"
              onClick={validateStepAndNext}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-bw-primary to-[#0099ff] px-6 py-2.5 text-sm font-bold text-white shadow-[0_0_20px_rgba(0,102,255,0.4)] transition active:scale-95"
            >
              Next Step
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={submitApplication}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-bw-primary to-bw-cyan px-7 py-3 text-sm font-bold text-bw-midnight shadow-[0_0_24px_rgba(0,180,255,0.45)] transition active:scale-95 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Submit Admission'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
