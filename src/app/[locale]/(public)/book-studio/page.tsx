import { PageHeader } from '@/components/ui/PageHeader';
import { EnquiryForm } from '@/components/forms/EnquiryForm';

export default function BookStudioPage() {
  return (
    <>
      <PageHeader
        eyebrow="Recording Studio Booking"
        title="Book a Studio Session"
        description="Submit your recording session request. Full real-time room availability, conflict-checked holds, and online advance payments connect in Phase 6."
      />
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="bw-card rounded-3xl p-6 sm:p-10">
          <EnquiryForm
            defaultType="studio_booking"
            defaultInterest="Recording Studio Session"
            source="book-studio"
          />
        </div>
      </section>
    </>
  );
}
