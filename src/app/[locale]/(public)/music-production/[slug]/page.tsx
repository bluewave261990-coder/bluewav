import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Clock3, IndianRupee, Mic2, Sparkles } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { getPublicServiceBySlug } from '@/lib/cms/queries';
import { getServiceImage } from '@/lib/media/catalog-images';
import { formatINR } from '@/lib/format';
import { Link } from '@/i18n/routing';

export default async function ProductionServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getPublicServiceBySlug(slug);
  if (!service || service.service_group !== 'production') {
    notFound();
  }

  return (
    <>
      <PageHeader
        eyebrow="Music Production Service"
        title={service.name_en}
        description={service.short_description_en}
      />
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-3 lg:px-8">
        <div className="space-y-5 lg:col-span-2">
          {/* Visual Service Banner */}
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-bw-cyan/20 bg-bw-navy shadow-[0_16px_48px_rgba(0,0,0,0.45)] sm:aspect-[21/9]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getServiceImage(service.slug, 'production', service.thumbnail_url)}
              alt={service.name_en}
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bw-midnight/80 via-bw-midnight/20 to-transparent"
            />
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-bw-cyan/40 bg-bw-midnight/80 px-3 py-1 text-[11px] font-semibold text-bw-cyan backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              Blue Waves Production
            </span>
          </div>

          {/* Quick Highlight Cards — 2-col crisp grid on phones */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="bw-card rounded-2xl p-4 sm:p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-bw-primary/20 text-bw-cyan">
                <IndianRupee className="h-4 w-4" />
              </div>
              <p className="mt-3 text-[11px] font-medium uppercase tracking-wider text-bw-muted">
                Pricing
              </p>
              <p className="mt-1 font-display text-sm font-bold text-bw-cyan tabular-nums sm:text-lg">
                {service.starting_price
                  ? `From ${formatINR(service.starting_price)}`
                  : 'Custom Quote'}
              </p>
            </div>
            <div className="bw-card rounded-2xl p-4 sm:p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-bw-cyan/15 text-bw-cyan">
                <Clock3 className="h-4 w-4" />
              </div>
              <p className="mt-3 text-[11px] font-medium uppercase tracking-wider text-bw-muted">
                Turnaround
              </p>
              <p className="mt-1 font-display text-sm font-bold text-white sm:text-lg">
                {service.estimated_duration || 'Scoped per project'}
              </p>
            </div>
          </div>

          <div className="bw-card rounded-3xl p-5 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-bw-cyan">
              <Sparkles className="h-3.5 w-3.5" />
              Service Overview
            </div>
            <p className="mt-3 text-sm leading-relaxed text-bw-muted sm:text-base">
              {service.short_description_en}
            </p>

            {service.inclusions && service.inclusions.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-bold text-white">What&apos;s Included</h3>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {service.inclusions.map((inc) => (
                    <li
                      key={inc}
                      className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-bw-midnight/70 px-3.5 py-2.5 text-xs text-white/90 sm:text-sm"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-bw-cyan" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/book-studio"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bw-primary to-bw-cyan px-6 py-3 text-sm font-bold text-bw-midnight shadow-[0_0_24px_rgba(0,180,255,0.4)] transition active:scale-[0.98]"
              >
                <Mic2 className="h-4 w-4" />
                Request Studio Session
              </Link>
              <Link
                href="/music-production"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.03] px-5 py-3 text-xs font-semibold text-white transition hover:border-bw-cyan hover:text-bw-cyan active:scale-[0.98]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                All Production Services
              </Link>
            </div>
          </div>
        </div>

        <div className="bw-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-bw-cyan">
                Direct Enquiry
              </p>
              <h2 className="mt-0.5 font-display text-lg font-bold text-white">
                Request Quotation
              </h2>
            </div>
          </div>
          <EnquiryForm
            defaultType="production"
            defaultInterest={service.name_en}
            source={`service:${service.slug}`}
          />
        </div>
      </section>
    </>
  );
}
