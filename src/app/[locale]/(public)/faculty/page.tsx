import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';
import { getPublishedFaculty } from '@/lib/cms/queries';

export default async function FacultyPage() {
  const faculty = await getPublishedFaculty();
  return (
    <>
      <PageHeader
        eyebrow="Music Academy Mentors"
        title="Our Faculty"
        description="Real, verified faculty profiles published with explicit consent. Zero fabricated qualifications or credentials."
      />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {faculty.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {faculty.map((f) => (
              <div key={f.id} className="bw-card rounded-2xl p-6">
                <h2 className="font-display text-xl font-bold text-white">{f.full_name}</h2>
                {f.specialization && <p className="mt-1 text-xs font-semibold text-bw-cyan">{f.specialization}</p>}
                {f.qualification && <p className="mt-2 text-xs text-white/80">{f.qualification}</p>}
                {f.bio_en && <p className="mt-3 text-sm text-bw-muted">{f.bio_en}</p>}
              </div>
            ))}
          </div>
        ) : (
          <EmptyCmsState
            title="Faculty directory ready"
            description="Verified faculty bios, specializations, and courses taught will appear once added and published in the Admin CMS."
            actionLabel="Enquire About Classes"
            actionHref="/contact"
          />
        )}
      </section>
    </>
  );
}
