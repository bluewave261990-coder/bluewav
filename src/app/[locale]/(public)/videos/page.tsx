import { PageHeader } from '@/components/ui/PageHeader';
import { YouTubePortfolioClient } from '@/components/media/YouTubePortfolioClient';
import { getPublishedVideos } from '@/lib/cms/queries';
import type { PortfolioVideoItem } from '@/lib/media/youtube';

export const dynamic = 'force-dynamic';

export default async function VideosPage() {
  const videos = (await getPublishedVideos()) as PortfolioVideoItem[];
  return (
    <>
      <PageHeader
        eyebrow="Visual Showcase"
        title="YouTube Songs & Video Portfolio"
        description="Watch our original releases, music videos, devotional songs, studio sessions, student performances, and live events directly on the site."
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <YouTubePortfolioClient videos={videos} />
      </section>
    </>
  );
}
