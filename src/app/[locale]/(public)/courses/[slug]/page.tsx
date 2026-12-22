import { notFound } from 'next/navigation';
import { Link } from '@/i18n/routing';
import { PageHeader } from '@/components/ui/PageHeader';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { getPublicCourseBySlug } from '@/lib/cms/queries';
import { getCourseImage } from '@/lib/media/catalog-images';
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
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-3 lg:px-8">
        <div className="space-y-5 lg:col-span-2">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-bw-cyan/20 bg-bw-navy shadow-[0_16px_48px_rgba(0,0,0,0.45)] sm:aspect-[21/9]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getCourseImage(course.slug, course.category_type, course.thumbnail_url)}
              alt={course.name_en}
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bw-midnight/80 via-bw-midnight/20 to-transparent"
            />
            <span className="absolute bottom-3 left-3 rounded-full border border-bw-cyan/40 bg-bw-midnight/80 px-3 py-1 text-[11px] font-semibold text-bw-cyan backdrop-blur-md">
              {course.category_label}
            </span>
          </div>
          <div className="bw-card rounded-2xl p-5 space-y-6 sm:rounded-3xl sm:p-8">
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
