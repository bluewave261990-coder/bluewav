import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';
import { getPublishedStudioRooms } from '@/lib/cms/queries';
import { formatINR } from '@/lib/format';

export default async function FacilitiesPage() {
  const rooms = await getPublishedStudioRooms();
  return (
    <>
      <PageHeader
        eyebrow="Studio Infrastructure"
        title="Studio Facilities"
        description="Acoustically treated recording rooms, monitoring setups, and academy classrooms — published strictly from verified studio inventory."
      />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {rooms.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rooms.map((r) => (
              <div key={r.id} className="bw-card rounded-2xl p-6">
                <h2 className="font-display text-xl font-bold text-white">{r.name_en}</h2>
                <p className="mt-2 text-sm text-bw-muted">{r.description_en}</p>
                <p className="mt-4 text-xs text-bw-cyan tabular-nums">
                  {r.hourly_rate ? `${formatINR(r.hourly_rate)} / hr` : 'Rate on request'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyCmsState
            title="Verified equipment & room specs pending CMS publish"
            description="Only real rooms and verified hardware actually owned by Blue Waves Music Studio are displayed here."
            actionLabel="Contact Studio"
            actionHref="/contact"
          />
        )}
      </section>
    </>
  );
}
