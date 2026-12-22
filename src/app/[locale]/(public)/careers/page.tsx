import { PageHeader } from '@/components/ui/PageHeader';
import { EnquiryForm } from '@/components/forms/EnquiryForm';

export default function CareersPage() {
  return (
    <>
      <PageHeader
        eyebrow="Join the Team"
        title="Careers"
        description="Faculty members, sound engineers, music producers, and studio coordinators interested in working with Blue Waves Music Studio may introduce themselves below."
      />
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="bw-card rounded-3xl p-6 sm:p-10">
          <EnquiryForm
            defaultType="career"
            defaultInterest="Faculty / Studio Role"
            source="careers"
          />
        </div>
      </section>
    </>
  );
}
