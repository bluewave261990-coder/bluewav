import { BlueWavesLogo } from '@/components/brand/BlueWavesLogo';
import { Link } from '@/i18n/routing';

export const metadata = {
  title: 'Faculty Portal',
  robots: { index: false, follow: false },
};

const FACULTY_MENU = [
  "Today's Classes", 'My Batches', 'Assigned Students', 'Mark Attendance',
  'Class Schedule', 'Upload Lessons', 'Upload Practice Material',
  'Create Assignments', 'Review Submissions', 'Student Assessment',
  'Examination Marks', 'Student Feedback', 'Leave Application',
  'Salary Details', 'Notifications',
];

export default function FacultyPortalPage() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <BlueWavesLogo />
        <Link href="/" className="text-xs text-bw-cyan hover:underline">← Website</Link>
      </div>
      <h1 className="font-display text-3xl font-extrabold text-white">Faculty Dashboard</h1>
      <p className="mt-2 text-sm text-bw-muted">
        Strictly scoped to your assigned courses, batches, and authorized student records. Mobile
        attendance marking &amp; LMS workflows deliver in Phases 3 &amp; 5.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {FACULTY_MENU.map((item) =>
          item === 'Mark Attendance' ? (
            <Link
              key={item}
              href="/faculty-portal/attendance"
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
