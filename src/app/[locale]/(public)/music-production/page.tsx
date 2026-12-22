import { Link } from '@/i18n/routing';
import { PageHeader } from '@/components/ui/PageHeader';
import { getPublicServices } from '@/lib/cms/queries';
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
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((svc) => (
            <Link
              key={svc.slug}
              href={`/music-production/${svc.slug}`}
              className="bw-card group flex flex-col rounded-2xl p-6 transition"
            >
              <h2 className="font-display text-lg font-bold text-white group-hover:text-bw-cyan transition">
                {svc.name_en}
              </h2>
              <p className="mt-2 flex-1 text-sm text-bw-muted">{svc.short_description_en}</p>
              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                <span className="text-bw-muted tabular-nums">
                  {svc.starting_price ? `From ${formatINR(svc.starting_price)}` : 'Quotation Request'}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-bw-cyan">
                  Details <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
