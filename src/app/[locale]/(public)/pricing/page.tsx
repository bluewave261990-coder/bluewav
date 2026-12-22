import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';
import { getPublishedPricingPackages } from '@/lib/cms/queries';
import { formatINR } from '@/lib/format';
import { Link } from '@/i18n/routing';

export default async function PricingPage() {
  const packages = await getPublishedPricingPackages();
  return (
    <>
      <PageHeader
        eyebrow="Transparent Pricing"
        title="Pricing & Packages"
        description="Studio rental slabs, production packages, and academy course plans in Indian Rupees (INR)."
      />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {packages.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-3">
            {packages.map((pkg) => (
              <div key={pkg.id} className="bw-card flex flex-col rounded-2xl p-7">
                <h2 className="font-display text-xl font-bold text-white">{pkg.name_en}</h2>
                <p className="mt-3 text-3xl font-extrabold text-bw-cyan tabular-nums">
                  {pkg.is_custom_quote ? 'Custom Quote' : formatINR(pkg.price)}
                </p>
                {pkg.billing_label && <p className="text-xs text-bw-muted">{pkg.billing_label}</p>}
                <p className="mt-4 flex-1 text-sm text-bw-muted">{pkg.description_en}</p>
                <Link href="/contact" className="mt-6 rounded-full bg-bw-primary px-5 py-2.5 text-center text-xs font-semibold text-white">
                  Enquire Now
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <EmptyCmsState
            title="Packages configured in Admin CMS"
            description="Official pricing packages in INR (including GST configuration where applicable) will appear here once published by the business owner."
            actionLabel="Request Custom Quote"
            actionHref="/contact"
          />
        )}
      </section>
    </>
  );
}
