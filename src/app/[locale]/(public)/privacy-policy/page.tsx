import { PageHeader } from '@/components/ui/PageHeader';
import { getPublishedLegalPage } from '@/lib/cms/queries';

export default async function PrivacyPolicyPage() {
  const page = await getPublishedLegalPage('privacy-policy');
  return (
    <>
      <PageHeader
        eyebrow="Legal & Privacy"
        title={page?.title_en || 'Privacy Policy'}
        description="Editable through Admin Website CMS and aligned with India's Digital Personal Data Protection (DPDP) Act, 2023."
      />
      <section className="mx-auto max-w-4xl space-y-4 px-4 py-16 text-sm leading-relaxed text-bw-muted sm:px-6">
        {page?.body_en ? (
          <div className="whitespace-pre-line">{page.body_en}</div>
        ) : (
          <div className="bw-card rounded-2xl p-8 space-y-4">
            <p className="text-white font-semibold">Privacy Policy Template Placeholder</p>
            <p>
              Blue Waves Music Studio respects your privacy. Personal information submitted through
              enquiries, admissions, studio bookings, and LMS portals is used strictly to deliver
              requested services. Private documents and client audio masters are stored separately
              from public media using signed access URLs.
            </p>
            <p>
              For students under 18 years of age, verifiable parent/guardian consent is required
              before processing personal data. Photo and video publication consent is strictly
              optional. Please publish your legally reviewed final policy through Admin → Website
              CMS.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
