'use client';

import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Printer,
  Save,
  ShieldCheck,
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
  { id: 0, code: 'A', label: 'Personal' },
  { id: 1, code: 'B', label: 'Guardian' },
  { id: 2, code: 'C', label: 'Education' },
  { id: 3, code: 'D', label: 'Courses' },
  { id: 4, code: 'E', label: 'Documents' },
  { id: 5, code: 'F', label: 'Fees' },
  { id: 6, code: 'G', label: 'Declaration' },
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
  const [applicationId, setApplicationId] = useState<string | undefined>();
  const [applicationRef, setApplicationRef] = useState<string | undefined>();
  const [resumeToken, setResumeToken] = useState<string | undefined>();
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [duplicateFlagged, setDuplicateFlagged] = useState(false);

  // Section A
  const [fullName, setFullName] = useState(initialName || '');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [mobile, setMobile] = useState(initialPhone || '');
  const [altMobile, setAltMobile] = useState('');
  const [email, setEmail] = useState(initialEmail || '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [country, setCountry] = useState('India');

  // Section B
  const [guardianName, setGuardianName] = useState('');
  const [guardianRel, setGuardianRel] = useState('');
  const [guardianMobile, setGuardianMobile] = useState('');
  const [guardianAlt, setGuardianAlt] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');

  // Section C
  const [school, setSchool] = useState('');
  const [qualification, setQualification] = useState('');
  const [occupation, setOccupation] = useState('');
  const [prevTraining, setPrevTraining] = useState('');
  const [prevExp, setPrevExp] = useState('');
  const [instruments, setInstruments] = useState('');
  const [objectives, setObjectives] = useState('');

  // Section D
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [courseLevel, setCourseLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [courseDuration, setCourseDuration] = useState('');
  const [learningMode, setLearningMode] = useState<'online' | 'offline' | 'hybrid'>('offline');
  const [classFormat, setClassFormat] = useState<'group' | 'personal'>('group');
  const [preferredFaculty, setPreferredFaculty] = useState('');
  const [preferredBatch, setPreferredBatch] = useState('');
  const [preferredDays, setPreferredDays] = useState('');
  const [preferredTiming, setPreferredTiming] = useState('');
  const [joiningDate, setJoiningDate] = useState('');

  // Section E
  const [documents, setDocuments] = useState<DocMeta[]>([]);
  const [docTypeSelect, setDocTypeSelect] = useState<DocMeta['document_type']>('student_photo');

  // Section F
  const [installmentPref, setInstallmentPref] = useState<'full' | 'quarterly' | 'monthly' | 'custom'>('monthly');
  const [paymentPref, setPaymentPref] = useState<'online' | 'upi' | 'cash' | 'card' | 'bank_transfer' | 'cheque'>('online');
  const [scholarshipRequest, setScholarshipRequest] = useState(false);
  const [serverFees, setServerFees] = useState<{
    course_fee_amount: number;
    total_payable_amount: number;
    initial_payment_amount: number;
    remaining_balance_amount: number;
  } | null>(null);

  // Section G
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
      setError('Unsupported file type. Only JPG, PNG, WebP, and PDF are allowed (SVG/executables blocked).');
      return;
    }
    if (file.size > MAX_DOC_FILE_BYTES) {
      setError('File exceeds 10 MB limit. Please compress and try again.');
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
    gender: gender || '',
    mobile_number: mobile,
    alternate_mobile: altMobile,
    email,
    address_line: address,
    city,
    state: stateName,
    pin_code: pinCode,
    country,
    guardian_name: guardianName,
    guardian_relationship: guardianRel,
    guardian_mobile: guardianMobile,
    guardian_alternate_mobile: guardianAlt,
    guardian_email: guardianEmail,
    emergency_contact: emergencyContact,
    school_or_college: school,
    qualification,
    occupation,
    previous_training: prevTraining,
    previous_experience: prevExp,
    existing_instruments: instruments,
    learning_objectives: objectives,
    selected_courses: selectedCourseObjects,
    course_level: courseLevel,
    course_duration: courseDuration,
    learning_mode: learningMode,
    class_format: classFormat,
    preferred_faculty: preferredFaculty,
    preferred_batch: preferredBatch,
    preferred_days: preferredDays,
    preferred_timing: preferredTiming,
    expected_joining_date: joiningDate,
    documents,
    installment_preference: installmentPref,
    payment_method_preference: paymentPref,
    scholarship_request: scholarshipRequest,
    consent_accuracy: cAccuracy,
    consent_academy_rules: cRules,
    consent_privacy_policy: cPrivacy,
    consent_terms: cTerms,
    consent_guardian_minor: cGuardian,
    consent_media_publication_optional: cMediaOpt,
    acknowledgement_name: ackName,
  });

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
      setApplicationRef(data.application_ref);
      if (data.resume_token) setResumeToken(data.resume_token);
      if (data.fees) setServerFees(data.fees);
      setInfoMsg(
        data.resume_token
          ? `Draft saved! Reference: ${data.application_ref} | Secure Resume Token (save this privately): ${data.resume_token}`
          : `Draft updated (${data.application_ref}).`
      );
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
    'w-full rounded-xl border border-white/15 bg-bw-midnight px-4 py-2.5 text-sm text-white placeholder:text-bw-muted/50 focus:border-bw-cyan focus:outline-none';
  const labelCls = 'mb-1.5 block text-xs font-medium text-bw-muted';

  if (submittedRef) {
    return (
      <div className="bw-card rounded-3xl p-8 sm:p-10 space-y-6 print:border-black print:bg-white print:text-black">
        <div className="flex items-center gap-3 text-emerald-400">
          <CheckCircle2 className="h-8 w-8" />
          <div>
            <h2 className="font-display text-2xl font-bold text-white print:text-black">
              Application Submitted
            </h2>
            <p className="text-xs text-bw-muted">
              Reference Number: <span className="font-mono text-sm font-bold text-bw-cyan">{submittedRef}</span>
            </p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-bw-muted print:text-black">
          Your application is now <strong>Under Review Queue</strong> (admissions are never
          automatically approved). Our academy team will review your details, verify documents if
          attached, schedule a demo/counselling call, confirm fees, and issue your unique Student ID.
        </p>

        {duplicateFlagged && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-300">
            Note: Our system detected a possible earlier application with matching contact details
            and flagged it for manual reviewer verification so your request is not lost.
          </div>
        )}

        <div className="grid gap-3 rounded-2xl border border-white/10 bg-bw-midnight/60 p-5 text-xs sm:grid-cols-2">
          <div><span className="text-bw-muted">Applicant:</span> <strong className="text-white">{fullName}</strong></div>
          <div><span className="text-bw-muted">Mobile:</span> <strong className="text-white">{mobile}</strong></div>
          <div><span className="text-bw-muted">Minor Status:</span> <strong className="text-white">{isMinor ? 'Under 18 (Guardian Consent Recorded)' : 'Adult (18+)'}</strong></div>
          <div><span className="text-bw-muted">Selected Courses:</span> <strong className="text-white">{selectedCourseObjects.map((c) => c.name).join(', ')}</strong></div>
        </div>

        <div className="flex flex-wrap gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full bg-bw-primary px-5 py-2.5 text-xs font-semibold text-white"
          >
            <Printer className="h-4 w-4" /> Print / Save PDF
          </button>
          <Link href="/" className="rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold text-white">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Toolbar + Progress Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-bw-muted">
          Step {step + 1} of {STEPS.length} — <span className="font-semibold text-bw-cyan">Section {STEPS[step].code}: {STEPS[step].label}</span>
          {applicationRef && <span className="ml-2 font-mono text-white">({applicationRef})</span>}
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admission/resume" className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-bw-muted hover:text-white">
            Resume Draft
          </Link>
          <button
            type="button"
            onClick={saveDraft}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full border border-bw-cyan/40 px-4 py-1.5 text-xs font-semibold text-bw-cyan hover:bg-bw-cyan hover:text-bw-midnight transition"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save Draft'}
          </button>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {STEPS.map((s) => (
          <button
            key={s.code}
            type="button"
            onClick={() => setStep(s.id)}
            className={`rounded-xl border px-1.5 py-2 text-center text-[11px] font-semibold transition ${
              step === s.id
                ? 'border-bw-cyan bg-bw-primary text-white'
                : s.id < step
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-white/10 bg-bw-navy/60 text-bw-muted'
            }`}
          >
            <span className="block font-mono">{s.code}</span>
            <span className="hidden sm:block truncate">{s.label}</span>
          </button>
        ))}
      </div>

      {infoMsg && (
        <div role="status" className="rounded-xl border border-bw-cyan/30 bg-bw-primary/10 px-4 py-3 text-xs text-bw-cyan break-all">
          {infoMsg}
        </div>
      )}
      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Section Content Card */}
      <div className="bw-card rounded-3xl p-6 sm:p-8 space-y-5">
        {step === 0 && (
          <>
            <h2 className="font-display text-xl font-bold text-white">Section A — Personal Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Student Full Name *</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Date of Birth * {calculatedAge !== null && <span className="text-bw-cyan">(Age: {calculatedAge}{isMinor ? ' — Minor' : ''})</span>}</label>
                <input type="date" required value={dob} onChange={(e) => setDob(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Gender (optional)</label>
                <select value={gender} onChange={(e) => setGender(e.target.value)} className={inputCls}>
                  <option value="">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Mobile Number *</label>
                <input type="tel" required value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="+91" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Alternate Mobile</label>
                <input type="tel" value={altMobile} onChange={(e) => setAltMobile(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Email Address</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Residential Address</label>
                <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>City</label>
                <input value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>State</label>
                <input value={stateName} onChange={(e) => setStateName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>PIN Code (6 digits)</label>
                <input maxLength={6} value={pinCode} onChange={(e) => setPinCode(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Country</label>
                <input value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls} />
              </div>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="font-display text-xl font-bold text-white">Section B — Parent &amp; Guardian Information</h2>
            {isMinor ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-300">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Applicant is under 18 years of age. Guardian details and verifiable guardian consent (Section G) are mandatory under India&apos;s DPDP Act 2023.</span>
              </div>
            ) : (
              <p className="text-xs text-bw-muted">Optional for students aged 18 and above; mandatory if the student is a minor.</p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className={labelCls}>Parent / Guardian Name {isMinor && '*'}</label><input value={guardianName} onChange={(e) => setGuardianName(e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Relationship {isMinor && '*'}</label><input value={guardianRel} onChange={(e) => setGuardianRel(e.target.value)} placeholder="Mother / Father / Legal Guardian" className={inputCls} /></div>
              <div><label className={labelCls}>Guardian Mobile {isMinor && '*'}</label><input type="tel" value={guardianMobile} onChange={(e) => setGuardianMobile(e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Alternate Contact</label><input type="tel" value={guardianAlt} onChange={(e) => setGuardianAlt(e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Guardian Email</label><input type="email" value={guardianEmail} onChange={(e) => setGuardianEmail(e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Emergency Contact</label><input value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} className={inputCls} /></div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="font-display text-xl font-bold text-white">Section C — Educational &amp; Musical Background</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className={labelCls}>School / College (optional)</label><input value={school} onChange={(e) => setSchool(e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Qualification (optional)</label><input value={qualification} onChange={(e) => setQualification(e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Occupation (optional)</label><input value={occupation} onChange={(e) => setOccupation(e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Existing Instruments Owned</label><input value={instruments} onChange={(e) => setInstruments(e.target.value)} className={inputCls} /></div>
              <div className="sm:col-span-2"><label className={labelCls}>Previous Music Training</label><textarea rows={2} value={prevTraining} onChange={(e) => setPrevTraining(e.target.value)} className={inputCls} /></div>
              <div className="sm:col-span-2"><label className={labelCls}>Previous Experience / Performances</label><textarea rows={2} value={prevExp} onChange={(e) => setPrevExp(e.target.value)} className={inputCls} /></div>
              <div className="sm:col-span-2"><label className={labelCls}>Learning Objectives</label><textarea rows={2} value={objectives} onChange={(e) => setObjectives(e.target.value)} className={inputCls} /></div>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="font-display text-xl font-bold text-white">Section D — Course Selection *</h2>
            <p className="text-xs text-bw-muted">Select up to 6 courses (vocal, instruments, production, or DAW software).</p>
            <div className="grid max-h-64 gap-2 overflow-y-auto rounded-xl border border-white/10 bg-bw-midnight/60 p-3 sm:grid-cols-2">
              {courses.map((c) => {
                const checked = selectedSlugs.includes(c.slug);
                return (
                  <label
                    key={c.slug}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition ${
                      checked ? 'border-bw-cyan bg-bw-primary/20 text-white' : 'border-white/10 text-bw-muted hover:text-white'
                    }`}
                  >
                    <input type="checkbox" checked={checked} onChange={() => toggleCourse(c.slug)} className="accent-bw-cyan" />
                    <span className="truncate font-medium">{c.name_en}</span>
                  </label>
                );
              })}
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls}>Level</label>
                <select value={courseLevel} onChange={(e) => setCourseLevel(e.target.value as typeof courseLevel)} className={inputCls}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Learning Mode</label>
                <select value={learningMode} onChange={(e) => setLearningMode(e.target.value as typeof learningMode)} className={inputCls}>
                  <option value="offline">Offline</option>
                  <option value="online">Online</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Class Format</label>
                <select value={classFormat} onChange={(e) => setClassFormat(e.target.value as typeof classFormat)} className={inputCls}>
                  <option value="group">Group Classes</option>
                  <option value="personal">Personal Classes</option>
                </select>
              </div>
              <div><label className={labelCls}>Preferred Days</label><input value={preferredDays} onChange={(e) => setPreferredDays(e.target.value)} placeholder="Mon/Wed/Fri" className={inputCls} /></div>
              <div><label className={labelCls}>Preferred Timing</label><input value={preferredTiming} onChange={(e) => setPreferredTiming(e.target.value)} placeholder="05:00 PM" className={inputCls} /></div>
              <div><label className={labelCls}>Expected Joining Date</label><input type="date" value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Preferred Faculty (optional)</label><input value={preferredFaculty} onChange={(e) => setPreferredFaculty(e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Preferred Batch (optional)</label><input value={preferredBatch} onChange={(e) => setPreferredBatch(e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Preferred Duration</label><input value={courseDuration} onChange={(e) => setCourseDuration(e.target.value)} placeholder="3 / 6 / 12 months" className={inputCls} /></div>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="font-display text-xl font-bold text-white">Section E — Document Upload (Private Storage)</h2>
            <p className="text-xs text-bw-muted">
              Aadhaar is <strong>not</strong> required by default. Allowed types: JPG, PNG, WebP, PDF (max 10 MB each). Files are stored in a private bucket once uploaded.
            </p>
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[200px]">
                <label className={labelCls}>Document Category</label>
                <select value={docTypeSelect} onChange={(e) => setDocTypeSelect(e.target.value as DocMeta['document_type'])} className={inputCls}>
                  <option value="student_photo">Student Photograph</option>
                  <option value="music_certificate">Previous Music Certificate (optional)</option>
                  <option value="guardian_consent">Signed Guardian Consent (if minor)</option>
                  <option value="optional_id">Identity Document (only if required)</option>
                  <option value="other">Other Document</option>
                </select>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-bw-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-bw-cyan hover:text-bw-midnight transition">
                <FileUp className="h-4 w-4" /> Attach File
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  className="hidden"
                  onChange={(e) => handleFilePick(e.target.files?.[0])}
                />
              </label>
            </div>
            {documents.length > 0 && (
              <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-bw-midnight/60">
                {documents.map((doc, idx) => (
                  <li key={`${doc.file_name}-${idx}`} className="flex items-center justify-between px-4 py-2.5 text-xs">
                    <span><strong className="text-white">{doc.file_name}</strong> <span className="text-bw-muted">({doc.document_type.replace(/_/g, ' ')} · {(doc.file_size_bytes / 1024).toFixed(0)} KB)</span></span>
                    <button type="button" onClick={() => setDocuments((p) => p.filter((_, i) => i !== idx))} className="text-red-400 hover:text-red-300" aria-label="Remove document">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {step === 5 && (
          <>
            <h2 className="font-display text-xl font-bold text-white">Section F — Fees &amp; Payment Preferences</h2>
            <p className="text-xs text-bw-muted">All fees, discounts, scholarships, and taxes are strictly calculated and verified on the server during review.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Installment Preference</label>
                <select value={installmentPref} onChange={(e) => setInstallmentPref(e.target.value as typeof installmentPref)} className={inputCls}>
                  <option value="monthly">Monthly Installments</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="full">Full Course Payment</option>
                  <option value="custom">Custom / Discuss with Counsellor</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Preferred Payment Mode</label>
                <select value={paymentPref} onChange={(e) => setPaymentPref(e.target.value as typeof paymentPref)} className={inputCls}>
                  <option value="online">Online Gateway (Razorpay — Phase 4)</option>
                  <option value="upi">UPI</option>
                  <option value="cash">Cash at Desk</option>
                  <option value="card">Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-bw-muted">
              <input type="checkbox" checked={scholarshipRequest} onChange={(e) => setScholarshipRequest(e.target.checked)} className="accent-bw-cyan" />
              Request scholarship / fee-discount consideration during counselling
            </label>
            <div className="rounded-xl border border-bw-cyan/20 bg-bw-primary/10 p-4 text-xs space-y-1.5">
              <p className="font-semibold text-bw-cyan">Server-Computed Summary</p>
              {serverFees && serverFees.total_payable_amount > 0 ? (
                <>
                  <p>Total Payable: <strong className="text-white tabular-nums">{formatINR(serverFees.total_payable_amount, true)}</strong></p>
                  <p>Estimated Initial Payment: <strong className="text-white tabular-nums">{formatINR(serverFees.initial_payment_amount, true)}</strong></p>
                  <p>Remaining Balance: <strong className="text-white tabular-nums">{formatINR(serverFees.remaining_balance_amount, true)}</strong></p>
                </>
              ) : (
                <p className="text-bw-muted">Exact fee structure for your selected course(s) will be calculated and confirmed by the server after review and counselling. No payment is charged upon form submission.</p>
              )}
            </div>
          </>
        )}

        {step === 6 && (
          <>
            <h2 className="font-display text-xl font-bold text-white">Section G — Declarations &amp; DPDP Consents</h2>
            <div className="space-y-3 text-xs text-bw-muted">
              <label className="flex items-start gap-2.5"><input type="checkbox" checked={cAccuracy} onChange={(e) => setCAccuracy(e.target.checked)} className="mt-0.5 accent-bw-primary" /><span>I confirm that all submitted information is accurate to the best of my knowledge. *</span></label>
              <label className="flex items-start gap-2.5"><input type="checkbox" checked={cRules} onChange={(e) => setCRules(e.target.checked)} className="mt-0.5 accent-bw-primary" /><span>I agree to abide by the Academy rules and attendance policies. *</span></label>
              <label className="flex items-start gap-2.5"><input type="checkbox" checked={cPrivacy} onChange={(e) => setCPrivacy(e.target.checked)} className="mt-0.5 accent-bw-primary" /><span>I accept the <Link href="/privacy-policy" className="text-bw-cyan underline">Privacy Policy</Link>. *</span></label>
              <label className="flex items-start gap-2.5"><input type="checkbox" checked={cTerms} onChange={(e) => setCTerms(e.target.checked)} className="mt-0.5 accent-bw-primary" /><span>I accept the <Link href="/terms" className="text-bw-cyan underline">Terms and Conditions</Link>. *</span></label>
              {isMinor && (
                <label className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-200"><input type="checkbox" checked={cGuardian} onChange={(e) => setCGuardian(e.target.checked)} className="mt-0.5 accent-amber-400" /><span><strong>Verifiable Parent / Guardian Consent (DPDP Act 2023):</strong> As the parent/legal guardian of this minor applicant (under 18), I consent to Blue Waves Music Studio processing the submitted information solely for music education services. *</span></label>
              )}
              <label className="flex items-start gap-2.5"><input type="checkbox" checked={cMediaOpt} onChange={(e) => setCMediaOpt(e.target.checked)} className="mt-0.5 accent-bw-cyan" /><span>(Optional) I consent to publication of student performance photos/videos on the website and social channels.</span></label>
            </div>
            <div>
              <label className={labelCls}>Digital Acknowledgement — Type Full Name *</label>
              <input value={ackName} onChange={(e) => setAckName(e.target.value)} placeholder={isMinor ? guardianName || 'Guardian Full Name' : fullName || 'Applicant Full Name'} className={inputCls} />
            </div>
          </>
        )}
      </div>

      {/* Footer Navigation Buttons */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="rounded-full border border-white/20 px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-40"
        >
          ← Previous
        </button>

        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            className="rounded-full bg-bw-primary px-6 py-2.5 text-xs font-semibold text-white hover:bg-bw-cyan hover:text-bw-midnight transition"
          >
            Next Section →
          </button>
        ) : (
          <button
            type="button"
            onClick={submitApplication}
            disabled={submitting}
            className="rounded-full bg-bw-primary px-7 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(0,102,255,0.45)] hover:bg-bw-cyan hover:text-bw-midnight transition disabled:opacity-60"
          >
            {submitting ? 'Submitting Application...' : 'Submit Admission Application'}
          </button>
        )}
      </div>
    </div>
  );
}
