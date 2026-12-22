import { PageHeader } from '@/components/ui/PageHeader';
import { PortfolioPlayerClient } from '@/components/media/PortfolioPlayerClient';
import { getPublishedPortfolioTracks } from '@/lib/cms/queries';

export default async function AudioPlayerPage() {
  const tracks = await getPublishedPortfolioTracks();
  return (
    <>
      <PageHeader
        eyebrow="Interactive Audio Player"
        title="Listen to Our Work"
        description="Full playlist controls with play/pause, seek, volume, and track navigation. Audio never autoplays without your click."
      />
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <PortfolioPlayerClient tracks={tracks} />
      </section>
    </>
  );
}
