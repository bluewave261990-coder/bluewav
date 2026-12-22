import { PageHeader } from '@/components/ui/PageHeader';
import { DemoBookingForm } from '@/components/forms/DemoBookingForm';
import { getPublicCourses } from '@/lib/cms/queries';

export default async function BookDemoPage() {
  const courses = await getPublicCourses();
  return (
    <>
      <PageHeader
        eyebrow="Music Academy · Trial Session"
        title="Book a Demo Class"
        description="Experience a trial session with our faculty before enrolling. Select your course, preferred date, time slot, and learning mode."
      />
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="bw-card rounded-3xl p-6 sm:p-10">
          <DemoBookingForm courses={courses} />
        </div>
      </section>
    </>
  );
}
