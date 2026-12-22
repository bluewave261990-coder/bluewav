import { Link } from '@/i18n/routing';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';
import { getPublishedEvents } from '@/lib/cms/queries';
import { ALL_EVENT_SERVICES } from '@/lib/cms/events-services';
import { formatDateIN, formatINR } from '@/lib/format';
import { ArrowRight } from 'lucide-react';

export default async function EventsPage() {
  const events = await getPublishedEvents();
  return (
    <>
      <PageHeader
        eyebrow="All Types of Events"
        title="Event Services & Live Shows"
        description="Complete musical event solutions — live concerts, wedding & sangeet, devotional bhajan sandhya, corporate shows, DJ nights, college fests, stage sound & workshops."
      />
      <section className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div>
          <h2 className="mb-6 font-display text-2xl font-bold text-white">
            Event Services We Offer
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {ALL_EVENT_SERVICES.map((item) => (
              <Link
                key={item.slug}
                href="/contact"
                className="bw-card group flex flex-col overflow-hidden rounded-2xl transition active:scale-[0.98]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-bw-navy">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bw-midnight/85 via-transparent to-transparent"
                  />
                  <span className="absolute left-3 top-3 rounded-full border border-bw-cyan/40 bg-bw-midnight/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-bw-cyan backdrop-blur-md">
                    {item.tag}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="font-display text-sm font-bold text-white transition group-hover:text-bw-cyan sm:text-base">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-bw-muted">
                    {item.shortDesc}
                  </p>
                  <span className="mt-3.5 inline-flex items-center gap-1 border-t border-white/10 pt-3 text-xs font-semibold text-bw-cyan">
                    Book Event <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-6 font-display text-2xl font-bold text-white">
            Upcoming Workshops &amp; Scheduled Events
          </h2>
          {events.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((ev) => (
                <div key={ev.id} className="bw-card rounded-2xl p-6">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-bw-cyan">
                    {ev.event_type}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold text-white">{ev.title_en}</h3>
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
              title="No public workshops scheduled right now"
              description="Planning a live show, wedding sangeet, bhajan sandhya, corporate event, or college fest? Send an enquiry for a custom quote."
              actionLabel="Book an Event"
              actionHref="/contact"
            />
          )}
        </div>
      </section>
    </>
  );
}
