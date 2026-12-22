import { PageHeader } from '@/components/ui/PageHeader';
import { Link } from '@/i18n/routing';

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Blue Waves"
        title="Where Music Comes to Life."
        description="Blue Waves Music Studio unites Music Production, a Professional Recording Studio, and a structured Music Academy into one creative ecosystem."
      />
      <section className="mx-auto max-w-5xl space-y-10 px-4 py-16 sm:px-6 lg:px-8">
        <div className="bw-card rounded-2xl p-8">
          <h2 className="font-display text-2xl font-bold text-white">Mission &amp; Vision</h2>
          <p className="mt-3 text-sm leading-relaxed text-bw-muted">
            Create. Record. Learn. Inspire. Our mission is to provide honest, industry-grade audio
            production, accessible studio infrastructure, and structured music education backed by a
            transparent digital experience for students, parents, artists, and commercial clients.
          </p>
        </div>
        <div className="bw-card rounded-2xl p-8">
          <h2 className="font-display text-2xl font-bold text-white">Founder Profiles</h2>
          <p className="mt-3 text-sm leading-relaxed text-bw-muted">
            Verified founder biographies, photos, and credentials will appear here once published
            through the Admin Website CMS. No fabricated achievements or statistics are displayed.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/courses" className="rounded-full bg-bw-primary px-6 py-2.5 text-sm font-semibold text-white">
            Explore Music Academy
          </Link>
          <Link href="/book-studio" className="rounded-full border border-bw-cyan/40 px-6 py-2.5 text-sm font-semibold text-bw-cyan">
            Book Studio
          </Link>
        </div>
      </section>
    </>
  );
}
