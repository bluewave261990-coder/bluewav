import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui/PageHeader';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { getPublicServiceBySlug } from '@/lib/cms/queries';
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
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-6 lg:col-span-2">
          <div className="bw-card rounded-2xl p-8">
            <h2 className="font-display text-xl font-bold text-white">Service Overview</h2>
            <p className="mt-3 text-sm leading-relaxed text-bw-muted">
              {service.short_description_en}
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-bw-midnight/60 p-4">
                <p className="text-xs text-bw-muted">Pricing</p>
                <p className="mt-1 font-semibold text-bw-cyan tabular-nums">
                  {service.starting_price
                    ? `Starting from ${formatINR(service.starting_price)}`
                    : 'Custom Quotation'}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-bw-midnight/60 p-4">
                <p className="text-xs text-bw-muted">Estimated Turnaround</p>
                <p className="mt-1 font-semibold text-white">
                  {service.estimated_duration || 'Confirmed upon scoping'}
                </p>
              </div>
            </div>
            {service.inclusions && service.inclusions.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-white">Service Inclusions</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-bw-muted space-y-1">
                  {service.inclusions.map((inc) => (
                    <li key={inc}>{inc}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/book-studio" className="rounded-full bg-bw-primary px-5 py-2 text-xs font-semibold text-white">
                Request Studio Session
              </Link>
              <Link href="/music-production" className="rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-white">
                ← All Production Services
              </Link>
            </div>
          </div>
        </div>

        <div className="bw-card rounded-2xl p-6">
          <h2 className="mb-4 font-display text-lg font-bold text-white">Request Quotation</h2>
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
