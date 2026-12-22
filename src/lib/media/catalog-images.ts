/**
 * Cohesive free CDN image mapping for all 21 Music Production services,
 * 11 Recording Studio services, and 25 Academy courses.
 * Stored inside public/images/catalog/ so Cloudflare Workers serves them
 * at $0 bandwidth cost with 100% owner control.
 * Any DB thumbnail_url uploaded via Admin overrides these defaults automatically.
 */

export const HERO_DEFAULT_IMAGE = '/images/catalog/hero-studio.jpg';

const SERVICE_IMAGE_MAP: Record<string, string> = {
  // Music Production (21)
  'original-song-production': '/images/catalog/prod-composition.jpg',
  'music-composition': '/images/catalog/prod-composition.jpg',
  'music-arrangement': '/images/catalog/prod-composition.jpg',
  'lyrics-writing': '/images/catalog/prod-composition.jpg',
  'album-production': '/images/catalog/prod-composition.jpg',

  'beat-production': '/images/catalog/prod-beat-edm.jpg',
  'music-programming': '/images/catalog/prod-beat-edm.jpg',
  'remix-production': '/images/catalog/prod-beat-edm.jpg',

  'background-music': '/images/catalog/prod-film-bgm.jpg',
  'film-scoring': '/images/catalog/prod-film-bgm.jpg',
  'sound-design': '/images/catalog/prod-film-bgm.jpg',
  'commercial-jingles': '/images/catalog/prod-film-bgm.jpg',
  'instrumental-music': '/images/catalog/prod-film-bgm.jpg',

  'mixing': '/images/catalog/prod-mixing-mastering.jpg',
  'mastering': '/images/catalog/prod-mixing-mastering.jpg',
  'audio-editing': '/images/catalog/prod-mixing-mastering.jpg',
  'audio-restoration': '/images/catalog/prod-mixing-mastering.jpg',

  'vocal-production': '/images/catalog/rec-vocal-booth.jpg',

  'devotional-music-production': '/images/catalog/prod-devotional.jpg',
  'cover-song-production': '/images/catalog/prod-devotional.jpg',
  'karaoke-track-creation': '/images/catalog/course-vocals.jpg',

  // Recording Studio (11)
  'vocal-recording': '/images/catalog/rec-vocal-booth.jpg',
  'voice-over-recording': '/images/catalog/rec-vocal-booth.jpg',
  'dubbing': '/images/catalog/rec-vocal-booth.jpg',
  'audiobook-recording': '/images/catalog/rec-vocal-booth.jpg',

  'podcast-recording': '/images/catalog/rec-podcast.jpg',

  'instrument-recording': '/images/catalog/rec-band-live.jpg',
  'multitrack-recording': '/images/catalog/rec-band-live.jpg',
  'band-recording': '/images/catalog/rec-band-live.jpg',
  'live-music-recording': '/images/catalog/rec-band-live.jpg',

  'studio-audio-editing': '/images/catalog/prod-mixing-mastering.jpg',
  'mixing-and-mastering': '/images/catalog/prod-mixing-mastering.jpg',
};

const COURSE_IMAGE_MAP: Record<string, string> = {
  // Vocals
  'vocal-and-singing': '/images/catalog/course-vocals.jpg',
  'hindustani-classical-music': '/images/catalog/prod-devotional.jpg',
  'bollywood-singing': '/images/catalog/course-vocals.jpg',
  'western-singing': '/images/catalog/rec-vocal-booth.jpg',
  'voice-training': '/images/catalog/course-vocals.jpg',

  // Guitars
  'acoustic-guitar': '/images/catalog/course-guitar.jpg',
  'electric-guitar': '/images/catalog/course-guitar.jpg',
  'bass-guitar': '/images/catalog/course-guitar.jpg',

  // Keys & Harmonium
  'keyboard': '/images/catalog/course-keys-piano.jpg',
  'piano': '/images/catalog/course-keys-piano.jpg',
  'harmonium': '/images/catalog/prod-devotional.jpg',

  // Percussion
  'drums': '/images/catalog/rec-band-live.jpg',
  'tabla': '/images/catalog/prod-devotional.jpg',

  // Theory, Production & Engineering
  'music-theory': '/images/catalog/prod-composition.jpg',
  'music-composition-course': '/images/catalog/prod-composition.jpg',
  'music-production-course': '/images/catalog/hero-studio.jpg',
  'sound-engineering': '/images/catalog/prod-mixing-mastering.jpg',
  'mixing-and-mastering-course': '/images/catalog/prod-mixing-mastering.jpg',
  'dj-and-electronic-music': '/images/catalog/prod-beat-edm.jpg',

  // DAW Software (6)
  'fl-studio': '/images/catalog/hero-studio.jpg',
  'logic-pro': '/images/catalog/hero-studio.jpg',
  'ableton-live': '/images/catalog/prod-beat-edm.jpg',
  'pro-tools': '/images/catalog/prod-mixing-mastering.jpg',
  'cubase': '/images/catalog/prod-composition.jpg',
  'adobe-audition': '/images/catalog/rec-podcast.jpg',
};

export function getServiceImage(
  slug: string,
  group: 'production' | 'recording' = 'production',
  dbThumbnailUrl?: string | null
): string {
  if (dbThumbnailUrl && dbThumbnailUrl.trim().length > 0) return dbThumbnailUrl;
  return (
    SERVICE_IMAGE_MAP[slug] ||
    (group === 'recording'
      ? '/images/catalog/rec-vocal-booth.jpg'
      : '/images/catalog/prod-composition.jpg')
  );
}

export function getCourseImage(
  slug: string,
  categoryType: 'music' | 'software_daw' = 'music',
  dbThumbnailUrl?: string | null
): string {
  if (dbThumbnailUrl && dbThumbnailUrl.trim().length > 0) return dbThumbnailUrl;
  return (
    COURSE_IMAGE_MAP[slug] ||
    (categoryType === 'software_daw'
      ? '/images/catalog/hero-studio.jpg'
      : '/images/catalog/course-vocals.jpg')
  );
}
