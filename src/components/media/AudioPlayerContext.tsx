'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { PublicPortfolioTrack } from '@/lib/cms/queries';

interface AudioPlayerContextValue {
  playlist: PublicPortfolioTrack[];
  currentTrack: PublicPortfolioTrack | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  loadPlaylist: (tracks: PublicPortfolioTrack[], startIndex?: number) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrev: () => void;
  seek: (seconds: number) => void;
  setVolume: (vol: number) => void;
  closePlayer: () => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

export function AudioPlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playlist, setPlaylist] = useState<PublicPortfolioTrack[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);

  const currentTrack =
    currentIndex >= 0 && currentIndex < playlist.length ? playlist[currentIndex] : null;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  const playIndex = useCallback((tracks: PublicPortfolioTrack[], idx: number) => {
    const target = tracks[idx];
    if (!target || !target.audio_url || !audioRef.current) return;
    audioRef.current.src = target.audio_url;
    audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  }, []);

  const loadPlaylist = useCallback(
    (tracks: PublicPortfolioTrack[], startIndex = 0) => {
      const playable = tracks.filter((t) => Boolean(t.audio_url));
      if (playable.length === 0) return;
      const safeIdx = Math.max(0, Math.min(startIndex, playable.length - 1));
      setPlaylist(playable);
      setCurrentIndex(safeIdx);
      playIndex(playable, safeIdx);
    },
    [playIndex]
  );

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (audio.paused) {
      audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentTrack]);

  const playNext = useCallback(() => {
    if (playlist.length === 0) return;
    const nextIdx = (currentIndex + 1) % playlist.length;
    setCurrentIndex(nextIdx);
    playIndex(playlist, nextIdx);
  }, [playlist, currentIndex, playIndex]);

  const playPrev = useCallback(() => {
    if (playlist.length === 0) return;
    const prevIdx = (currentIndex - 1 + playlist.length) % playlist.length;
    setCurrentIndex(prevIdx);
    playIndex(playlist, prevIdx);
  }, [playlist, currentIndex, playIndex]);

  const seek = useCallback((seconds: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = seconds;
    setCurrentTime(seconds);
  }, []);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setVolumeState(clamped);
  }, []);

  const closePlayer = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
    }
    setIsPlaying(false);
    setCurrentIndex(-1);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  return (
    <AudioPlayerContext.Provider
      value={{
        playlist,
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        loadPlaylist,
        togglePlayPause,
        playNext,
        playPrev,
        seek,
        setVolume,
        closePlayer,
      }}
    >
      {children}
      {/* Never autoplays without explicit user interaction */}
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={playNext}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />
    </AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer() {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) throw new Error('useAudioPlayer must be used inside AudioPlayerProvider');
  return ctx;
}
