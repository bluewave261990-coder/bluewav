'use client';

import { useMemo, useState } from 'react';
import { Play, Pause, Music2 } from 'lucide-react';
import { PORTFOLIO_CATEGORIES } from '@/lib/cms/catalog';
import type { PublicPortfolioTrack } from '@/lib/cms/queries';
import { useAudioPlayer } from './AudioPlayerContext';
import { formatDuration } from '@/lib/format';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';

export function PortfolioPlayerClient({ tracks }: { tracks: PublicPortfolioTrack[] }) {
  const [category, setCategory] = useState<string>('all');
  const { currentTrack, isPlaying, loadPlaylist, togglePlayPause } = useAudioPlayer();

  const filtered = useMemo(
    () => (category === 'all' ? tracks : tracks.filter((t) => t.category === category)),
    [tracks, category]
  );

  if (tracks.length === 0) {
    return (
      <EmptyCmsState
        title="No published audio tracks yet"
        description="Authorized studio releases, original songs, devotional tracks, jingles, and consented student performances uploaded via the Admin Portfolio CMS will appear here with our interactive waveform player. Zero fabricated tracks are displayed."
        actionLabel="Enquire About Our Work"
        actionHref="/contact"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
            category === 'all'
              ? 'bg-bw-primary text-white'
              : 'border border-white/15 text-bw-muted hover:text-white'
          }`}
        >
          All Categories
        </button>
        {PORTFOLIO_CATEGORIES.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              category === cat.slug
                ? 'bg-bw-primary text-white'
                : 'border border-white/15 text-bw-muted hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-bw-navy/60">
        {filtered.map((track, idx) => {
          const active = currentTrack?.id === track.id;
          return (
            <div
              key={track.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-white/5 transition"
            >
              <div className="flex items-center gap-4 min-w-0">
                <button
                  type="button"
                  disabled={!track.audio_url}
                  onClick={() => {
                    if (active) {
                      togglePlayPause();
                    } else {
                      loadPlaylist(filtered, idx);
                    }
                  }}
                  aria-label={active && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bw-primary text-white transition hover:bg-bw-cyan hover:text-bw-midnight disabled:opacity-40"
                >
                  {active && isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 ml-0.5" />
                  )}
                </button>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{track.title}</p>
                  <p className="truncate text-xs text-bw-muted">
                    {track.artist_name} · {track.category.replace(/-/g, ' ')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-bw-muted">
                <Music2 className="h-4 w-4 text-bw-cyan" />
                <span className="tabular-nums">{formatDuration(track.duration_seconds)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
