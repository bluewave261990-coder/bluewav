import { PageHeader } from '@/components/ui/PageHeader';
import { PortfolioPlayerClient } from '@/components/media/PortfolioPlayerClient';
import { getPublishedPortfolioTracks } from '@/lib/cms/queries';

export default async function PortfolioPage() {
  const tracks = await getPublishedPortfolioTracks();
  return (
    <>
      <PageHeader
        eyebrow="Work Showcase"
        title="Music Portfolio"
        description="Original songs, cover songs, devotional music, film music, instrumental music, jingles, student performances, music videos, and studio sessions."
      />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <PortfolioPlayerClient tracks={tracks} />
      </section>
    </>
  );
}
