import { Link } from '@/i18n/routing';
import { PageHeader } from '@/components/ui/PageHeader';
import { getPublicServices } from '@/lib/cms/queries';
import { getServiceImage } from '@/lib/media/catalog-images';
import { formatINR } from '@/lib/format';
import { ArrowRight } from 'lucide-react';

export default async function MusicProductionPage() {
  const services = await getPublicServices('production');

  return (
    <>
      <PageHeader
        eyebrow="Division 01 · Production"
        title="Music Production Services"
        description="Configurable end-to-end production services spanning composition, arrangement, scoring, mixing, mastering, devotional music, commercial jingles, and full albums."
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {services.map((svc) => (
            <Link
              key={svc.slug}
              href={`/music-production/${svc.slug}`}
              className="bw-card group flex flex-col overflow-hidden rounded-2xl transition active:scale-[0.98]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-bw-navy">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getServiceImage(svc.slug, 'production', svc.thumbnail_url)}
                  alt={svc.name_en}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bw-midnight/85 via-transparent to-transparent"
                />
                <span className="absolute left-3 top-3 rounded-full border border-bw-cyan/35 bg-bw-midnight/75 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-bw-cyan backdrop-blur-md">
                  Production
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h2 className="font-display text-base font-bold text-white transition group-hover:text-bw-cyan sm:text-lg">
                  {svc.name_en}
                </h2>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-bw-muted sm:mt-2 sm:text-sm">
                  {svc.short_description_en}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs sm:mt-5 sm:pt-4">
                  <span className="text-bw-muted tabular-nums">
                    {svc.starting_price
                      ? `From ${formatINR(svc.starting_price)}`
                      : 'Custom Quotation'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-bw-cyan">
                    Details <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
