'use client';

import { useMemo, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import {
  extractYouTubeId,
  getVideoCategoryLabel,
  getYouTubeEmbedUrl,
  getYouTubeThumbUrl,
  type PortfolioVideoItem,
} from '@/lib/media/youtube';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';

export function YouTubePortfolioClient({
  videos,
  showEmptyCta = true,
}: {
  videos: PortfolioVideoItem[];
  showEmptyCta?: boolean;
}) {
  const [category, setCategory] = useState('all');
  const [playingId, setPlayingId] = useState<string | null>(null);

  const validVideos = useMemo(
    () =>
      videos
        .map((v) => ({ ...v, ytId: extractYouTubeId(v.youtube_url) }))
        .filter((v): v is PortfolioVideoItem & { ytId: string } => Boolean(v.ytId)),
    [videos]
  );

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(validVideos.map((v) => v.category)))],
    [validVideos]
  );

  const filtered = useMemo(
    () => (category === 'all' ? validVideos : validVideos.filter((v) => v.category === category)),
    [validVideos, category]
  );

  if (validVideos.length === 0) {
    return (
      <EmptyCmsState
        title="Add your YouTube songs & videos"
        description="Paste any YouTube song, music video, devotional track, or live event link in Admin → YouTube Videos to display and play it directly here."
        actionLabel={showEmptyCta ? 'Add YouTube Videos' : undefined}
        actionHref={showEmptyCta ? '/admin/media/videos' : undefined}
      />
    );
  }

  return (
    <div className="space-y-6">
      {categories.length > 2 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                category === cat
                  ? 'bg-bw-primary text-white shadow-[0_0_16px_rgba(0,102,255,0.4)]'
                  : 'border border-white/15 text-bw-muted hover:text-white'
              }`}
            >
              {cat === 'all' ? 'All Videos' : getVideoCategoryLabel(cat)}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((v) => {
          const isPlaying = playingId === v.id;
          return (
            <article key={v.id} className="bw-card flex flex-col overflow-hidden rounded-2xl">
              <div className="relative aspect-video w-full overflow-hidden bg-black">
                {isPlaying ? (
                  <iframe
                    src={getYouTubeEmbedUrl(v.ytId)}
                    title={v.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlayingId(v.id)}
                    aria-label={`Play ${v.title}`}
                    className="group relative h-full w-full text-left"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={v.thumbnail_url || getYouTubeThumbUrl(v.ytId)}
                      alt={v.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-bw-primary to-bw-cyan text-white shadow-[0_0_28px_rgba(0,180,255,0.65)] transition group-hover:scale-110">
                      <Play className="h-6 w-6 fill-current ml-0.5" />
                    </span>
                  </button>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-bw-cyan">
                    {getVideoCategoryLabel(v.category)}
                  </span>
                  <a
                    href={`https://www.youtube.com/watch?v=${v.ytId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open on YouTube"
                    className="inline-flex items-center gap-1 text-[11px] text-bw-muted hover:text-bw-cyan"
                  >
                    YouTube <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <h3 className="mt-1.5 font-display text-sm font-bold text-white sm:text-base">
                  {v.title}
                </h3>
                {v.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-bw-muted">{v.description}</p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
