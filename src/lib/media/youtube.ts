export const VIDEO_CATEGORIES = [
  { value: 'original-songs', label: 'Original Songs' },
  { value: 'music-videos', label: 'Music Videos' },
  { value: 'cover-songs', label: 'Cover Songs' },
  { value: 'devotional-music', label: 'Devotional Music' },
  { value: 'film-music', label: 'Film Music & BGM' },
  { value: 'instrumental-music', label: 'Instrumental Music' },
  { value: 'commercial-jingles', label: 'Commercial Jingles' },
  { value: 'student-performances', label: 'Student Performances' },
  { value: 'studio-sessions', label: 'Studio Sessions' },
] as const;

export type VideoCategoryValue = (typeof VIDEO_CATEGORIES)[number]['value'];

const VALID_VIDEO_ID = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Safely extracts an 11-char YouTube video ID from watch, share, shorts, live, or embed URLs.
 * Rejects non-YouTube hosts to prevent unsafe iframe sources.
 */
export function extractYouTubeId(input: string | null | undefined): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (VALID_VIDEO_ID.test(trimmed)) return trimmed;

  let url: URL;
  try {
    url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
  let id: string | null = null;

  if (host === 'youtu.be') {
    id = url.pathname.split('/').filter(Boolean)[0] ?? null;
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (url.pathname === '/watch') {
      id = url.searchParams.get('v');
    } else {
      const parts = url.pathname.split('/').filter(Boolean);
      if (['embed', 'shorts', 'live', 'v'].includes(parts[0] ?? '') && parts[1]) {
        id = parts[1];
      }
    }
  } else {
    return null;
  }

  return id && VALID_VIDEO_ID.test(id) ? id : null;
}

export function getYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&autoplay=1`;
}

export function getYouTubeThumbUrl(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

export function getVideoCategoryLabel(value: string): string {
  return VIDEO_CATEGORIES.find((c) => c.value === value)?.label ?? value.replace(/-/g, ' ');
}

export interface PortfolioVideoItem {
  id: string;
  title: string;
  category: string;
  description?: string | null;
  youtube_url: string;
  thumbnail_url?: string | null;
  created_at?: string;
}
