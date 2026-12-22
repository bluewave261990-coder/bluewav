'use client';

import { Pause, Play, SkipBack, SkipForward, Volume2, X } from 'lucide-react';
import { useAudioPlayer } from './AudioPlayerContext';
import { formatDuration } from '@/lib/format';

export function StickyAudioPlayer() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    togglePlayPause,
    playNext,
    playPrev,
    seek,
    setVolume,
    closePlayer,
  } = useAudioPlayer();

  if (!currentTrack) return null;

  return (
    <aside
      aria-label="Audio Player"
      className="fixed bottom-[calc(env(safe-area-inset-bottom)+5.2rem)] left-3 right-3 z-50 rounded-2xl border border-bw-cyan/30 bg-bw-navy/95 px-4 py-3 text-white shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-2xl lg:bottom-0 lg:left-0 lg:right-0 lg:rounded-none lg:border-x-0 lg:border-b-0 lg:border-t"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-bw-primary to-bw-cyan text-xs font-bold text-white">
            BW
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{currentTrack.title}</p>
            <p className="truncate text-xs text-bw-muted">{currentTrack.artist_name}</p>
          </div>
        </div>

        <div className="flex flex-1 flex-col items-center gap-1 min-w-[200px] max-w-lg">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={playPrev}
              aria-label="Previous track"
              className="rounded-full p-1.5 text-bw-muted hover:text-white transition"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-bw-primary text-white hover:bg-bw-cyan hover:text-bw-midnight transition"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={playNext}
              aria-label="Next track"
              className="rounded-full p-1.5 text-bw-muted hover:text-white transition"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>
          <div className="flex w-full items-center gap-2 text-[11px] tabular-nums text-bw-muted">
            <span>{formatDuration(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              value={Math.min(currentTime, duration || 1)}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="Seek track position"
              className="h-1 flex-1 accent-bw-cyan cursor-pointer"
            />
            <span>{formatDuration(duration)}</span>
          </div>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <Volume2 className="h-4 w-4 text-bw-muted" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume"
            className="h-1 w-20 accent-bw-cyan cursor-pointer"
          />
          <button
            type="button"
            onClick={closePlayer}
            aria-label="Close audio player"
            className="ml-2 rounded-full p-1.5 text-bw-muted hover:bg-white/10 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
