import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';
import { getPublishedEvents } from '@/lib/cms/queries';
import { formatDateIN, formatINR } from '@/lib/format';

export default async function EventsPage() {
  const events = await getPublishedEvents();
  return (
    <>
      <PageHeader
        eyebrow="Community & Learning"
        title="Workshops & Events"
        description="Masterclasses, student recitals, open-mic evenings, and production workshops."
      />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {events.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((ev) => (
              <div key={ev.id} className="bw-card rounded-2xl p-6">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-bw-cyan">
                  {ev.event_type}
                </span>
                <h2 className="mt-2 font-display text-xl font-bold text-white">{ev.title_en}</h2>
                <p className="mt-2 text-xs text-bw-muted">
                  {formatDateIN(ev.start_at)} · {ev.venue || 'Venue TBA'}
                </p>
                {ev.description_en && <p className="mt-3 text-sm text-bw-muted">{ev.description_en}</p>}
                <p className="mt-4 text-xs font-semibold text-bw-cyan tabular-nums">
                  {Number(ev.registration_fee) > 0 ? formatINR(ev.registration_fee) : 'Free / Register'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyCmsState
            title="No workshops scheduled right now"
            description="Upcoming workshops, recitals, and events published via the Admin CMS will appear here with online registration support."
          />
        )}
      </section>
    </>
  );
}
