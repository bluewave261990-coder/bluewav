import { Link } from '@/i18n/routing';
import { getPublicCourses } from '@/lib/cms/queries';
import { formatINR } from '@/lib/format';

export default async function AdminCoursesPage() {
  const courses = await getPublicCourses();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Courses Management (Module 08)</h1>
          <p className="mt-1 text-sm opacity-70">
            All {courses.length} configurable Music Academy &amp; DAW software programs. Existing student enrollments retain their agreed fee &amp; syllabus snapshot.
          </p>
        </div>
        <Link href="/admin/syllabus" className="rounded-full bg-bw-primary px-5 py-2 text-xs font-semibold text-white">
          Manage Syllabus Versions
        </Link>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-current/10 text-xs uppercase opacity-65">
            <tr>
              <th className="py-2 pr-4">Code</th>
              <th className="py-2 pr-4">Course</th>
              <th className="py-2 pr-4">Category</th>
              <th className="py-2 pr-4">Modes</th>
              <th className="py-2">Monthly Fee</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-current/10">
            {courses.map((c) => (
              <tr key={c.slug}>
                <td className="py-2.5 pr-4 font-mono text-xs">{c.course_code}</td>
                <td className="py-2.5 pr-4 font-medium">{c.name_en}</td>
                <td className="py-2.5 pr-4 text-xs opacity-75">{c.category_label}</td>
                <td className="py-2.5 pr-4 text-xs capitalize">{c.learning_modes.join(', ')}</td>
                <td className="py-2.5 text-xs tabular-nums">{c.monthly_fee ? formatINR(c.monthly_fee) : 'Configure'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
