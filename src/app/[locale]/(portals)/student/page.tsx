import { BlueWavesLogo } from '@/components/brand/BlueWavesLogo';
import { Link } from '@/i18n/routing';

export const metadata = {
  title: 'Student Portal',
  robots: { index: false, follow: false },
};

const STUDENT_MENU = [
  'My Profile', 'My Courses', 'My Batch', 'Class Timetable', 'My Attendance',
  'Video Lessons', 'Audio Lessons', 'Music Notes', 'Practice Material',
  'Assignments', 'Practice Submissions', 'My Fees', 'Pay Fees',
  'Download Receipts', 'Exam Results', 'Progress Report', 'My ID Card',
  'Certificates', 'Notifications', 'Support',
];

export default function StudentPortalPage() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <BlueWavesLogo />
        <Link href="/" className="text-xs text-bw-cyan hover:underline">← Website</Link>
      </div>
      <h1 className="font-display text-3xl font-extrabold text-white">Student Dashboard</h1>
      <p className="mt-2 text-sm text-bw-muted">
        Mobile-first portal strictly scoped via RLS to your own authorized records. Full LMS,
        payments, exams, ID card, and certificates unlock across Phases 3–5.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        {STUDENT_MENU.map((item) =>
          item === 'My Fees' || item === 'Pay Fees' || item === 'Download Receipts' ? (
            <Link
              key={item}
              href="/student/fees"
              className="bw-card rounded-xl p-4 text-xs font-semibold text-bw-cyan hover:border-bw-cyan transition"
            >
              {item} →
            </Link>
          ) : (
            <div key={item} className="bw-card rounded-xl p-4 text-xs font-medium text-white">
              {item}
            </div>
          )
        )}
      </div>
    </main>
  );
}
