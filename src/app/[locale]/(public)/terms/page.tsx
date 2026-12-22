import { PageHeader } from '@/components/ui/PageHeader';
import { getPublishedLegalPage } from '@/lib/cms/queries';

export default async function TermsPage() {
  const page = await getPublishedLegalPage('terms');
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title={page?.title_en || 'Terms and Conditions'}
        description="CMS-editable terms governing Music Academy enrollment, Recording Studio sessions, and Production Projects."
      />
      <section className="mx-auto max-w-4xl px-4 py-16 text-sm leading-relaxed text-bw-muted sm:px-6">
        {page?.body_en ? (
          <div className="whitespace-pre-line">{page.body_en}</div>
        ) : (
          <div className="bw-card rounded-2xl p-8">
            <p className="text-white font-semibold">Terms &amp; Conditions Placeholder</p>
            <p className="mt-2">
              Please publish your legally reviewed Terms and Conditions (academy attendance rules,
              fee due dates, studio session overtime, project revision caps, and intellectual
              property terms) via Admin → Website CMS.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
