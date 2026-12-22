import { Link } from '@/i18n/routing';
import { PageHeader } from '@/components/ui/PageHeader';
import { getPublicCourses } from '@/lib/cms/queries';

export default async function AcademyPage() {
  const courses = await getPublicCourses();
  const dawCount = courses.filter((c) => c.category_type === 'software_daw').length;
  const musicCount = courses.length - dawCount;

  return (
    <>
      <PageHeader
        eyebrow="Division 03 · Education"
        title="Blue Waves Music Academy"
        description="Structured music education for beginners, intermediate musicians, and aspiring producers—available in Online, Offline, and Hybrid formats."
      />
      <section className="mx-auto max-w-7xl space-y-12 px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="bw-card rounded-2xl p-7">
            <p className="text-3xl font-extrabold text-bw-cyan tabular-nums">{musicCount}</p>
            <h2 className="mt-2 font-display text-lg font-bold text-white">Vocal, Instrument &amp; Production Programs</h2>
            <p className="mt-2 text-sm text-bw-muted">Indian classical, Bollywood, Western vocals, guitars, keys, percussion, engineering &amp; DJing.</p>
          </div>
          <div className="bw-card rounded-2xl p-7">
            <p className="text-3xl font-extrabold text-bw-cyan tabular-nums">{dawCount}</p>
            <h2 className="mt-2 font-display text-lg font-bold text-white">DAW Software Tracks</h2>
            <p className="mt-2 text-sm text-bw-muted">FL Studio, Logic Pro, Ableton Live, Pro Tools, Cubase, and Adobe Audition.</p>
          </div>
          <div className="bw-card rounded-2xl p-7">
            <p className="text-3xl font-extrabold text-bw-cyan">3 Modes</p>
            <h2 className="mt-2 font-display text-lg font-bold text-white">Online · Offline · Hybrid</h2>
            <p className="mt-2 text-sm text-bw-muted">Group and personal class options with LMS lessons, exams, and QR-verified certificates.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/courses" className="rounded-full bg-bw-primary px-6 py-3 text-sm font-semibold text-white">
            Browse All Courses
          </Link>
          <Link href="/admission" className="rounded-full border border-bw-cyan/50 px-6 py-3 text-sm font-semibold text-bw-cyan">
            Online Admission
          </Link>
          <Link href="/book-demo" className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white">
            Book Demo Class
          </Link>
        </div>
      </section>
    </>
  );
}
