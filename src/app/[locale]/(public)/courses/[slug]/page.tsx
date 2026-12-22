import { notFound } from 'next/navigation';
import { Link } from '@/i18n/routing';
import { PageHeader } from '@/components/ui/PageHeader';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { getPublicCourseBySlug } from '@/lib/cms/queries';
import { formatINR } from '@/lib/format';

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getPublicCourseBySlug(slug);
  if (!course) notFound();

  return (
    <>
      <PageHeader
        eyebrow={course.category_label}
        title={course.name_en}
        description={course.short_description_en}
      />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-6 lg:col-span-2">
          <div className="bw-card rounded-2xl p-8 space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-bw-midnight/60 p-4">
                <p className="text-xs text-bw-muted">Course Code</p>
                <p className="mt-1 font-mono text-sm font-semibold text-white">{course.course_code}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-bw-midnight/60 p-4">
                <p className="text-xs text-bw-muted">Levels</p>
                <p className="mt-1 text-sm font-semibold text-white capitalize">
                  {course.level_options.join(', ')}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-bw-midnight/60 p-4">
                <p className="text-xs text-bw-muted">Modes</p>
                <p className="mt-1 text-sm font-semibold text-white capitalize">
                  {course.learning_modes.join(', ')}
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-bw-cyan/20 bg-bw-primary/10 p-5">
              <p className="text-xs text-bw-cyan uppercase tracking-wider font-semibold">Fee Structure</p>
              <p className="mt-1 text-sm text-white tabular-nums">
                {course.monthly_fee
                  ? `Monthly: ${formatINR(course.monthly_fee)}`
                  : 'Official course fees, installment plans, and batch schedules are confirmed upon CMS configuration and admission counselling.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/admission" className="rounded-full bg-bw-primary px-6 py-2.5 text-sm font-semibold text-white">
                Apply for Admission
              </Link>
              <Link href="/book-demo" className="rounded-full border border-bw-cyan/40 px-6 py-2.5 text-sm font-semibold text-bw-cyan">
                Book Demo Class
              </Link>
              <Link href="/courses" className="rounded-full border border-white/20 px-6 py-2.5 text-sm font-semibold text-white">
                ← All Courses
              </Link>
            </div>
          </div>
        </div>

        <div className="bw-card rounded-2xl p-6">
          <h2 className="mb-4 font-display text-lg font-bold text-white">Course Enquiry</h2>
          <EnquiryForm
            defaultType="academy"
            defaultInterest={course.name_en}
            source={`course:${course.slug}`}
          />
        </div>
      </section>
    </>
  );
}
