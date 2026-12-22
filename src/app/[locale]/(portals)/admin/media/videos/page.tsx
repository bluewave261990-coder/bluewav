import { Link } from '@/i18n/routing';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { VideoManagerClient } from '@/components/media/VideoManagerClient';
import type { PortfolioVideoItem } from '@/lib/media/youtube';

export const dynamic = 'force-dynamic';

export default async function AdminVideosPage() {
  let videos: PortfolioVideoItem[] = [];
  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from('portfolio_videos')
        .select('id,title,category,description,youtube_url,thumbnail_url,created_at')
        .order('created_at', { ascending: false });
      videos = (data ?? []).filter((v) => Boolean(v.youtube_url)) as PortfolioVideoItem[];
    }
  } catch {
    videos = [];
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">YouTube Video Portfolio</h1>
          <p className="mt-1 text-sm opacity-70">
            Paste links from your YouTube channel so visitors can watch music videos, devotional songs, studio sessions, and live events directly on your website.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/videos" className="rounded-full border border-current/15 px-4 py-2 text-xs font-semibold">
            View Live Videos →
          </Link>
          <Link href="/admin/media/gallery" className="rounded-full bg-bw-primary px-4 py-2 text-xs font-semibold text-white">
            Photos &amp; Banner
          </Link>
        </div>
      </div>

      <VideoManagerClient initialVideos={videos} />
    </div>
  );
}
