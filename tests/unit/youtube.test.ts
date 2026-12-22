import { describe, expect, it } from 'vitest';
import { extractYouTubeId, getYouTubeEmbedUrl, getYouTubeThumbUrl } from '@/lib/media/youtube';

describe('YouTube URL parser safety', () => {
  it('extracts valid 11-char IDs from standard YouTube URL formats', () => {
    expect(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ?si=abc')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://www.youtube.com/live/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(getYouTubeEmbedUrl('dQw4w9WgXcQ')).toContain('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
    expect(getYouTubeThumbUrl('dQw4w9WgXcQ')).toBe('https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
  });

  it('rejects non-YouTube hosts and invalid strings', () => {
    expect(extractYouTubeId('https://evil.com/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(extractYouTubeId('javascript:alert(1)')).toBeNull();
    expect(extractYouTubeId('not-a-url')).toBeNull();
    expect(extractYouTubeId('')).toBeNull();
  });
});
