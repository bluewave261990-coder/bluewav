import { PageHeader } from '@/components/ui/PageHeader';
import { getPublishedLegalPage } from '@/lib/cms/queries';

export default async function RefundPolicyPage() {
  const page = await getPublishedLegalPage('refund-policy');
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title={page?.title_en || 'Cancellation and Refund Policy'}
        description="CMS-editable rules covering studio booking reschedules, academy admission refunds, and production advances."
      />
      <section className="mx-auto max-w-4xl px-4 py-16 text-sm leading-relaxed text-bw-muted sm:px-6">
        {page?.body_en ? (
          <div className="whitespace-pre-line">{page.body_en}</div>
        ) : (
          <div className="bw-card rounded-2xl p-8">
            <p className="text-white font-semibold">Cancellation &amp; Refund Policy Placeholder</p>
            <p className="mt-2">
              Please publish your official studio cancellation notice window, rescheduling terms,
              workshop refunds, and academy fee refund rules via Admin → Website CMS.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
