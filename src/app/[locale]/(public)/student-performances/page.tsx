import { PageHeader } from '@/components/ui/PageHeader';
import { PortfolioPlayerClient } from '@/components/media/PortfolioPlayerClient';
import { getPublishedPortfolioTracks } from '@/lib/cms/queries';

export default async function StudentPerformancesPage() {
  const tracks = (await getPublishedPortfolioTracks()).filter(
    (t) => t.category === 'student-performances'
  );
  return (
    <>
      <PageHeader
        eyebrow="Music Academy Showcase"
        title="Student Performances"
        description="Only performances with explicit student (and parent/guardian consent for minors under 18) are displayed publicly."
      />
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <PortfolioPlayerClient tracks={tracks} />
      </section>
    </>
  );
}
