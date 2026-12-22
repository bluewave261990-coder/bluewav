import { PageHeader } from '@/components/ui/PageHeader';
import { AdmissionWizard } from '@/components/admissions/AdmissionWizard';
import { getPublicCourses } from '@/lib/cms/queries';

export default async function AdmissionPage({
  searchParams,
}: {
  searchParams: Promise<{ enquiry_id?: string; name?: string; phone?: string; email?: string }>;
}) {
  const [courses, sp] = await Promise.all([getPublicCourses(), searchParams]);

  return (
    <>
      <PageHeader
        eyebrow="Music Academy Admissions"
        title="Quick Online Admission"
        description="Simple 3-step form — takes under 1 minute! Choose your course, timing, and confirm. Our team will contact you to finalize batch & fees."
      />
      <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <AdmissionWizard
          courses={courses}
          initialEnquiryId={sp.enquiry_id}
          initialName={sp.name}
          initialPhone={sp.phone}
          initialEmail={sp.email}
        />
      </section>
    </>
  );
}
