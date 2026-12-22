import { Link } from '@/i18n/routing';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';
import { getPublicServices, getPublishedStudioRooms } from '@/lib/cms/queries';
import { getServiceImage } from '@/lib/media/catalog-images';
import { formatINR } from '@/lib/format';
import { ArrowRight } from 'lucide-react';

export default async function RecordingStudioPage() {
  const [services, rooms] = await Promise.all([
    getPublicServices('recording'),
    getPublishedStudioRooms(),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Division 02 · Studio"
        title="Recording Studio Services"
        description="Multi-room vocal, instrument, multitrack, podcast, dubbing, voice-over, audiobook, and live recording workflows."
      />
      <section className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:space-y-16 sm:px-6 sm:py-16 lg:px-8">
        <div>
          <h2 className="mb-5 font-display text-xl font-bold text-white sm:mb-6 sm:text-2xl">
            Available Recording Services
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {services.map((svc) => (
              <Link
                key={svc.slug}
                href="/book-studio"
                className="bw-card group flex flex-col overflow-hidden rounded-2xl transition active:scale-[0.98]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-bw-navy">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getServiceImage(svc.slug, 'recording', svc.thumbnail_url)}
                    alt={svc.name_en}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bw-midnight/85 via-transparent to-transparent"
                  />
                  <span className="absolute left-3 top-3 rounded-full border border-bw-cyan/35 bg-bw-midnight/75 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-bw-cyan backdrop-blur-md">
                    Studio
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="font-display text-base font-bold text-white transition group-hover:text-bw-cyan sm:text-lg">
                    {svc.name_en}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-bw-muted sm:mt-2 sm:text-sm">
                    {svc.short_description_en}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 border-t border-white/10 pt-3.5 text-xs font-semibold text-bw-cyan">
                    Request Booking <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-6 font-display text-2xl font-bold text-white">Studio Rooms &amp; Rates</h2>
          {rooms.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {rooms.map((room) => (
                <div key={room.id} className="bw-card rounded-2xl p-6">
                  <h3 className="font-display text-xl font-bold text-white">{room.name_en}</h3>
                  <p className="mt-2 text-sm text-bw-muted">{room.description_en}</p>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-lg bg-bw-midnight p-3">
                      <span className="text-bw-muted block">Hourly</span>
                      <span className="font-semibold text-bw-cyan tabular-nums">{formatINR(room.hourly_rate)}</span>
                    </div>
                    <div className="rounded-lg bg-bw-midnight p-3">
                      <span className="text-bw-muted block">Half Day</span>
                      <span className="font-semibold text-bw-cyan tabular-nums">{formatINR(room.half_day_rate)}</span>
                    </div>
                    <div className="rounded-lg bg-bw-midnight p-3">
                      <span className="text-bw-muted block">Full Day</span>
                      <span className="font-semibold text-bw-cyan tabular-nums">{formatINR(room.full_day_rate)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyCmsState
              title="Studio rooms will appear once published"
              description="Room specs, equipment lists, capacities, and hourly/half-day/full-day pricing are configured in the Admin Studio Rooms module."
              actionLabel="Request a Session"
              actionHref="/book-studio"
            />
          )}
        </div>
      </section>
    </>
  );
}
