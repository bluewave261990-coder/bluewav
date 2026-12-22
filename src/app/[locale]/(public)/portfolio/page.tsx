import { PageHeader } from '@/components/ui/PageHeader';
import { PortfolioPlayerClient } from '@/components/media/PortfolioPlayerClient';
import { YouTubePortfolioClient } from '@/components/media/YouTubePortfolioClient';
import { getPublishedPortfolioTracks, getPublishedVideos } from '@/lib/cms/queries';
import type { PortfolioVideoItem } from '@/lib/media/youtube';

export const dynamic = 'force-dynamic';

export default async function PortfolioPage() {
  const [tracks, videos] = await Promise.all([
    getPublishedPortfolioTracks(),
    getPublishedVideos(),
  ]);
  return (
    <>
      <PageHeader
        eyebrow="Work Showcase"
        title="Music & Video Portfolio"
        description="Listen to tracks and watch YouTube releases: original songs, cover songs, devotional music, film music, jingles, student performances, and live studio sessions."
      />
      <section className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div>
          <h2 className="mb-6 font-display text-2xl font-bold text-white">
            YouTube Videos &amp; Songs
          </h2>
          <YouTubePortfolioClient videos={videos as PortfolioVideoItem[]} />
        </div>
        <div>
          <h2 className="mb-6 font-display text-2xl font-bold text-white">Audio Tracks</h2>
          <PortfolioPlayerClient tracks={tracks} />
        </div>
      </section>
    </>
  );
}
