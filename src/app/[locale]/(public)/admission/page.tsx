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
        eyebrow="Music Academy Admissions · Module 05"
        title="Online Student Admission"
        description="Complete Sections A through G below. Save your draft anytime to resume later securely. Applications are reviewed by our team before approval and Student ID issuance."
      />
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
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
