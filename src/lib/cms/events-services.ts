export interface EventServiceItem {
  slug: string;
  title: string;
  shortDesc: string;
  tag: string;
  image: string;
}

export const ALL_EVENT_SERVICES: EventServiceItem[] = [
  {
    slug: 'live-concerts',
    title: 'Live Concerts & Musical Nights',
    shortDesc: 'Full artist line-up, live band coordination, stage setup, and professional live audio engineering.',
    tag: 'Live Show',
    image: '/images/catalog/rec-band-live.jpg',
  },
  {
    slug: 'wedding-sangeet',
    title: 'Wedding & Sangeet Events',
    shortDesc: 'Live singers, orchestra, sangeet track editing, custom bridal/entry mixes, and complete sound support.',
    tag: 'Celebrations',
    image: '/images/catalog/course-vocals.jpg',
  },
  {
    slug: 'bhajan-sandhya',
    title: 'Bhajan Sandhya & Devotional Events',
    shortDesc: 'Soulful live bhajan, kirtan, mata ki chowki, and devotional musical evenings with acoustic clarity.',
    tag: 'Devotional',
    image: '/images/catalog/prod-devotional.jpg',
  },
  {
    slug: 'corporate-shows',
    title: 'Corporate Events & Annual Functions',
    shortDesc: 'Sound, ambient music, live performers, award show cues, and crisp mic setup for conferences and galas.',
    tag: 'Corporate',
    image: '/images/catalog/hero-studio.jpg',
  },
  {
    slug: 'dj-private-parties',
    title: 'DJ Nights & Private Parties',
    shortDesc: 'High-energy DJ setups, custom remix playlists, sound systems, and party lighting coordination.',
    tag: 'Party & DJ',
    image: '/images/catalog/prod-beat-edm.jpg',
  },
  {
    slug: 'college-school-fests',
    title: 'College & School Cultural Fests',
    shortDesc: 'Stage sound management, student band support, backing tracks, and live judging/recording options.',
    tag: 'Campus Events',
    image: '/images/catalog/course-guitar.jpg',
  },
  {
    slug: 'stage-sound-lighting',
    title: 'Stage Sound & Live Recording',
    shortDesc: 'PA systems, wireless mics, stage monitors, mixing consoles, and multitrack live event audio capture.',
    tag: 'Sound & Tech',
    image: '/images/catalog/prod-mixing-mastering.jpg',
  },
  {
    slug: 'workshops-open-mics',
    title: 'Workshops, Open Mics & Talent Shows',
    shortDesc: 'Curated studio open-mic nights, student recitals, music masterclasses, and live showcase filming.',
    tag: 'Community',
    image: '/images/catalog/rec-podcast.jpg',
  },
];
