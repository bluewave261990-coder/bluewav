// Structural catalog definitions strictly reflecting the Master Prompt lists.
// ZERO fabricated prices, testimonials, awards, equipment models, or fake faculty claims.

export interface ServiceItem {
  slug: string;
  name_en: string;
  name_hi?: string;
  service_group: 'production' | 'recording';
  short_description_en: string;
  short_description_hi?: string;
  inclusions?: string[];
  estimated_duration?: string | null;
  starting_price?: number | null;
  thumbnail_url?: string | null;
  is_quotation_only: boolean;
  is_featured?: boolean;
}

export interface CourseItem {
  slug: string;
  course_code: string;
  name_en: string;
  name_hi?: string;
  category_slug: string;
  category_label: string;
  category_type: 'music' | 'software_daw';
  short_description_en: string;
  level_options: string[];
  learning_modes: string[];
  duration_label?: string | null;
  monthly_fee?: number | null;
  full_course_fee?: number | null;
  thumbnail_url?: string | null;
  is_featured?: boolean;
}

export const PRODUCTION_SERVICES: ServiceItem[] = [
  { slug: 'original-song-production', name_en: 'Original Song Production', service_group: 'production', short_description_en: 'End-to-end production for original releases from melody to final master.', is_quotation_only: true, is_featured: true },
  { slug: 'music-composition', name_en: 'Music Composition', service_group: 'production', short_description_en: 'Custom melodic and harmonic composition tailored to your vision.', is_quotation_only: true, is_featured: true },
  { slug: 'music-arrangement', name_en: 'Music Arrangement', service_group: 'production', short_description_en: 'Full instrumentation, structure, and dynamic song arrangement.', is_quotation_only: true, is_featured: true },
  { slug: 'lyrics-writing', name_en: 'Lyrics Writing', service_group: 'production', short_description_en: 'Original lyric writing crafted to match genre, mood, and melody.', is_quotation_only: true },
  { slug: 'beat-production', name_en: 'Beat Production', service_group: 'production', short_description_en: 'Custom hip-hop, pop, electronic, and fusion instrumental beats.', is_quotation_only: true, is_featured: true },
  { slug: 'background-music', name_en: 'Background Music', service_group: 'production', short_description_en: 'Atmospheric background scores for video, digital, and stage media.', is_quotation_only: true },
  { slug: 'film-scoring', name_en: 'Film Scoring', service_group: 'production', short_description_en: 'Cinematic underscoring synced carefully to visual storytelling.', is_quotation_only: true, is_featured: true },
  { slug: 'sound-design', name_en: 'Sound Design', service_group: 'production', short_description_en: 'Bespoke sonic textures, foley accents, and creative audio elements.', is_quotation_only: true },
  { slug: 'mixing', name_en: 'Mixing', service_group: 'production', short_description_en: 'Balanced clarity, depth, EQ, compression, and spatial stereo imaging.', is_quotation_only: true, is_featured: true },
  { slug: 'mastering', name_en: 'Mastering', service_group: 'production', short_description_en: 'Release-ready loudness, tonal polish, and streaming-compliant masters.', is_quotation_only: true },
  { slug: 'vocal-production', name_en: 'Vocal Production', service_group: 'production', short_description_en: 'Vocal comping, tuning, alignment, harmonies, and creative polish.', is_quotation_only: true },
  { slug: 'devotional-music-production', name_en: 'Devotional Music Production', service_group: 'production', short_description_en: 'Authentic bhajan, mantra, aarti, and spiritual music production.', is_quotation_only: true },
  { slug: 'cover-song-production', name_en: 'Cover Song Production', service_group: 'production', short_description_en: 'Fresh acoustic or studio-produced arrangements for cover releases.', is_quotation_only: true },
  { slug: 'karaoke-track-creation', name_en: 'Karaoke Track Creation', service_group: 'production', short_description_en: 'Clean custom backing tracks recreated in your preferred vocal scale.', is_quotation_only: true },
  { slug: 'commercial-jingles', name_en: 'Commercial Jingles', service_group: 'production', short_description_en: 'Memorable sonic branding, radio spots, and ad campaign jingles.', is_quotation_only: true },
  { slug: 'instrumental-music', name_en: 'Instrumental Music', service_group: 'production', short_description_en: 'Standalone instrumental compositions for listening and media licensing.', is_quotation_only: true },
  { slug: 'music-programming', name_en: 'Music Programming', service_group: 'production', short_description_en: 'MIDI orchestration, synth programming, and modern rhythm design.', is_quotation_only: true },
  { slug: 'audio-editing', name_en: 'Audio Editing', service_group: 'production', short_description_en: 'Tight timing edits, cleanup, comping, and noise reduction.', is_quotation_only: true },
  { slug: 'audio-restoration', name_en: 'Audio Restoration', service_group: 'production', short_description_en: 'Repairing hum, hiss, clicks, and archival audio recordings.', is_quotation_only: true },
  { slug: 'remix-production', name_en: 'Remix Production', service_group: 'production', short_description_en: 'Reimagining authorized tracks into fresh club or fusion mixes.', is_quotation_only: true },
  { slug: 'album-production', name_en: 'Album Production', service_group: 'production', short_description_en: 'Cohesive EP and full-length album production and project direction.', is_quotation_only: true },
];

export const RECORDING_SERVICES: ServiceItem[] = [
  { slug: 'vocal-recording', name_en: 'Vocal Recording', service_group: 'recording', short_description_en: 'Acoustically treated vocal tracking sessions with engineer support.', is_quotation_only: true, is_featured: true },
  { slug: 'instrument-recording', name_en: 'Instrument Recording', service_group: 'recording', short_description_en: 'Clean capture for acoustic, classical, and electric instruments.', is_quotation_only: true, is_featured: true },
  { slug: 'multitrack-recording', name_en: 'Multitrack Recording', service_group: 'recording', short_description_en: 'Synchronized multi-channel session tracking for full ensembles.', is_quotation_only: true, is_featured: true },
  { slug: 'voice-over-recording', name_en: 'Voice-over Recording', service_group: 'recording', short_description_en: 'Broadcast-ready voice capture for ads, films, and explainers.', is_quotation_only: true, is_featured: true },
  { slug: 'dubbing', name_en: 'Dubbing', service_group: 'recording', short_description_en: 'Precision lip-sync dialogue replacement and regional dubbing.', is_quotation_only: true },
  { slug: 'podcast-recording', name_en: 'Podcast Recording', service_group: 'recording', short_description_en: 'Multi-mic podcast sessions with monitoring and post cleanup.', is_quotation_only: true, is_featured: true },
  { slug: 'audiobook-recording', name_en: 'Audiobook Recording', service_group: 'recording', short_description_en: 'Long-form narration recording in a quiet, consistent space.', is_quotation_only: true },
  { slug: 'band-recording', name_en: 'Band Recording', service_group: 'recording', short_description_en: 'Dedicated session workflow for tight band recordings.', is_quotation_only: true },
  { slug: 'live-music-recording', name_en: 'Live Music Recording', service_group: 'recording', short_description_en: 'Capturing organic live performances with studio fidelity.', is_quotation_only: true },
  { slug: 'studio-audio-editing', name_en: 'Audio Editing', service_group: 'recording', short_description_en: 'Post-session cleanup, breath control, and arrangement tightening.', is_quotation_only: true },
  { slug: 'mixing-and-mastering', name_en: 'Mixing and Mastering', service_group: 'recording', short_description_en: 'Finishing recorded sessions to professional release standards.', is_quotation_only: true, is_featured: true },
];

export const ACADEMY_COURSES: CourseItem[] = [
  { slug: 'vocal-and-singing', course_code: 'CRS-VOC-01', name_en: 'Vocal and Singing', category_slug: 'vocals', category_label: 'Vocal & Singing', category_type: 'music', short_description_en: 'Foundational pitch, breath control, expression, and song performance.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'], is_featured: true },
  { slug: 'hindustani-classical-music', course_code: 'CRS-VOC-02', name_en: 'Hindustani Classical Music', category_slug: 'vocals', category_label: 'Vocal & Singing', category_type: 'music', short_description_en: 'Swar, taal, alankar, and structured raga study.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'], is_featured: true },
  { slug: 'bollywood-singing', course_code: 'CRS-VOC-03', name_en: 'Bollywood Singing', category_slug: 'vocals', category_label: 'Vocal & Singing', category_type: 'music', short_description_en: 'Stylistic expression, mic technique, and playback song rendition.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'western-singing', course_code: 'CRS-VOC-04', name_en: 'Western Singing', category_slug: 'vocals', category_label: 'Vocal & Singing', category_type: 'music', short_description_en: 'Contemporary pop, rock, and jazz vocal phrasing and harmony.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'voice-training', course_code: 'CRS-VOC-05', name_en: 'Voice Training', category_slug: 'vocals', category_label: 'Vocal & Singing', category_type: 'music', short_description_en: 'Vocal stamina, resonance, diction, and healthy technique.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'acoustic-guitar', course_code: 'CRS-STR-01', name_en: 'Acoustic Guitar', category_slug: 'strings', category_label: 'Guitars & Strings', category_type: 'music', short_description_en: 'Chords, strumming, fingerpicking, scales, and song accompaniment.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'], is_featured: true },
  { slug: 'electric-guitar', course_code: 'CRS-STR-02', name_en: 'Electric Guitar', category_slug: 'strings', category_label: 'Guitars & Strings', category_type: 'music', short_description_en: 'Rhythm riffs, lead phrasing, tone shaping, and improvisation.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'bass-guitar', course_code: 'CRS-STR-03', name_en: 'Bass Guitar', category_slug: 'strings', category_label: 'Guitars & Strings', category_type: 'music', short_description_en: 'Groove fundamentals, timing lock, walking lines, and pocket playing.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'keyboard', course_code: 'CRS-KEY-01', name_en: 'Keyboard', category_slug: 'keys', category_label: 'Keyboard, Piano & Harmonium', category_type: 'music', short_description_en: 'Chord progressions, accompaniment, voices, and live playing.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'], is_featured: true },
  { slug: 'piano', course_code: 'CRS-KEY-02', name_en: 'Piano', category_slug: 'keys', category_label: 'Keyboard, Piano & Harmonium', category_type: 'music', short_description_en: 'Notation, hand independence, technique, and repertoire.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'drums', course_code: 'CRS-PRC-01', name_en: 'Drums', category_slug: 'percussion', category_label: 'Drums & Tabla', category_type: 'music', short_description_en: 'Stick control, grooves, fills, meter, and dynamic kit playing.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline'] },
  { slug: 'tabla', course_code: 'CRS-PRC-02', name_en: 'Tabla', category_slug: 'percussion', category_label: 'Drums & Tabla', category_type: 'music', short_description_en: 'Classical bols, thekas, layakari, and accompaniment.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'harmonium', course_code: 'CRS-KEY-03', name_en: 'Harmonium', category_slug: 'keys', category_label: 'Keyboard, Piano & Harmonium', category_type: 'music', short_description_en: 'Bellow control, scale mastery, and classical/devotional accompaniment.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'music-theory', course_code: 'CRS-PRD-01', name_en: 'Music Theory', category_slug: 'production-theory', category_label: 'Theory, Production & Engineering', category_type: 'music', short_description_en: 'Scales, intervals, harmony, rhythm notation, and ear training.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'music-composition-course', course_code: 'CRS-PRD-02', name_en: 'Music Composition', category_slug: 'production-theory', category_label: 'Theory, Production & Engineering', category_type: 'music', short_description_en: 'Songwriting craft, motif development, and arrangement structure.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'music-production-course', course_code: 'CRS-PRD-03', name_en: 'Music Production', category_slug: 'production-theory', category_label: 'Theory, Production & Engineering', category_type: 'music', short_description_en: 'Hands-on modern music production workflow from idea to bounce.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'], is_featured: true },
  { slug: 'sound-engineering', course_code: 'CRS-PRD-04', name_en: 'Sound Engineering', category_slug: 'production-theory', category_label: 'Theory, Production & Engineering', category_type: 'music', short_description_en: 'Signal flow, mic placement, acoustics, and session engineering.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'hybrid'], is_featured: true },
  { slug: 'mixing-and-mastering-course', course_code: 'CRS-PRD-05', name_en: 'Mixing and Mastering', category_slug: 'production-theory', category_label: 'Theory, Production & Engineering', category_type: 'music', short_description_en: 'Practical EQ, dynamics, FX routing, loudness, and stem delivery.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'dj-and-electronic-music', course_code: 'CRS-PRD-06', name_en: 'DJ and Electronic Music', category_slug: 'production-theory', category_label: 'Theory, Production & Engineering', category_type: 'music', short_description_en: 'Beatmatching, set curation, transitions, and electronic workflow.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'hybrid'] },
  // 6 DAW Software Training Courses
  { slug: 'fl-studio', course_code: 'CRS-DAW-01', name_en: 'FL Studio', category_slug: 'daw-software', category_label: 'DAW Software Training', category_type: 'software_daw', short_description_en: 'Workflow mastery in FL Studio: sequencing, synthesis, and mixing.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'logic-pro', course_code: 'CRS-DAW-02', name_en: 'Logic Pro', category_slug: 'daw-software', category_label: 'DAW Software Training', category_type: 'software_daw', short_description_en: 'Recording, MIDI, arrangement, and post workflow in Logic Pro.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'ableton-live', course_code: 'CRS-DAW-03', name_en: 'Ableton Live', category_slug: 'daw-software', category_label: 'DAW Software Training', category_type: 'software_daw', short_description_en: 'Session view, live performance, sound design, and arrangement.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'pro-tools', course_code: 'CRS-DAW-04', name_en: 'Pro Tools', category_slug: 'daw-software', category_label: 'DAW Software Training', category_type: 'software_daw', short_description_en: 'Industry-standard tracking, editing, and mixing workflows.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'hybrid'] },
  { slug: 'cubase', course_code: 'CRS-DAW-05', name_en: 'Cubase', category_slug: 'daw-software', category_label: 'DAW Software Training', category_type: 'software_daw', short_description_en: 'Scoring, MIDI orchestration, vocal editing, and mixing in Cubase.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
  { slug: 'adobe-audition', course_code: 'CRS-DAW-06', name_en: 'Adobe Audition', category_slug: 'daw-software', category_label: 'DAW Software Training', category_type: 'software_daw', short_description_en: 'Voice editing, podcast post-production, and audio restoration.', level_options: ['beginner', 'intermediate', 'advanced'], learning_modes: ['offline', 'online', 'hybrid'] },
];

export const PORTFOLIO_CATEGORIES = [
  { slug: 'original-songs', label: 'Original Songs' },
  { slug: 'cover-songs', label: 'Cover Songs' },
  { slug: 'devotional-music', label: 'Devotional Music' },
  { slug: 'film-music', label: 'Film Music' },
  { slug: 'instrumental-music', label: 'Instrumental Music' },
  { slug: 'commercial-jingles', label: 'Commercial Jingles' },
  { slug: 'student-performances', label: 'Student Performances' },
  { slug: 'music-videos', label: 'Music Videos' },
  { slug: 'studio-sessions', label: 'Studio Sessions' },
] as const;

export interface AdminSidebarItem {
  label: string;
  href: string;
  icon: string;
}

export interface AdminSidebarGroup {
  label: string;
  items: AdminSidebarItem[];
}

export const ADMIN_SIDEBAR_GROUPS: AdminSidebarGroup[] = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', href: '/admin', icon: 'LayoutDashboard' }],
  },
  {
    label: 'CRM & Admissions',
    items: [
      { label: 'Enquiries & CRM', href: '/admin/cms/enquiries', icon: 'Inbox' },
      { label: 'Demo Classes', href: '/admin/crm/demos', icon: 'CalendarCheck' },
      { label: 'Online Admissions', href: '/admin/admissions', icon: 'FileText' },
    ],
  },
  {
    label: 'Academy & Students',
    items: [
      { label: 'Students', href: '/admin/students', icon: 'Users' },
      { label: 'Parents & Guardians', href: '/admin/guardians', icon: 'UserCheck' },
      { label: 'Courses', href: '/admin/courses', icon: 'BookOpen' },
      { label: 'Course Syllabus', href: '/admin/syllabus', icon: 'ListTree' },
      { label: 'Batches', href: '/admin/batches', icon: 'Layers' },
      { label: 'Timetable', href: '/admin/timetable', icon: 'Calendar' },
      { label: 'Attendance', href: '/admin/attendance', icon: 'ClipboardCheck' },
    ],
  },
  {
    label: 'LMS & Credentials',
    items: [
      { label: 'LMS', href: '/admin/lms', icon: 'GraduationCap' },
      { label: 'Lessons', href: '/admin/lms/lessons', icon: 'PlayCircle' },
      { label: 'Assignments', href: '/admin/lms/assignments', icon: 'FileCheck' },
      { label: 'Examinations', href: '/admin/examinations', icon: 'Award' },
      { label: 'Results', href: '/admin/results', icon: 'BarChart3' },
      { label: 'ID Cards', href: '/admin/id-cards', icon: 'IdCard' },
      { label: 'Certificates', href: '/admin/certificates', icon: 'BadgeCheck' },
    ],
  },
  {
    label: 'People & HR',
    items: [
      { label: 'Faculty', href: '/admin/faculty', icon: 'Mic2' },
      { label: 'Employees', href: '/admin/employees', icon: 'Briefcase' },
      { label: 'Payroll', href: '/admin/payroll', icon: 'Wallet' },
    ],
  },
  {
    label: 'Fees & Billing',
    items: [
      { label: 'Fees', href: '/admin/fees', icon: 'IndianRupee' },
      { label: 'Installments', href: '/admin/installments', icon: 'CalendarClock' },
      { label: 'Receipts', href: '/admin/receipts', icon: 'Receipt' },
      { label: 'Discounts & Scholarships', href: '/admin/discounts', icon: 'Percent' },
    ],
  },
  {
    label: 'Studio & Production',
    items: [
      { label: 'Studio Rooms', href: '/admin/studio/rooms', icon: 'Sliders' },
      { label: 'Studio Booking', href: '/admin/studio/bookings', icon: 'Clock' },
      { label: 'Clients', href: '/admin/clients', icon: 'Building2' },
      { label: 'Quotations', href: '/admin/quotations', icon: 'FileSpreadsheet' },
      { label: 'Production Projects', href: '/admin/production/projects', icon: 'Disc3' },
    ],
  },
  {
    label: 'Inventory',
    items: [
      { label: 'Equipment & Inventory', href: '/admin/inventory/equipment', icon: 'Headphones' },
      { label: 'Maintenance', href: '/admin/inventory/maintenance', icon: 'Wrench' },
    ],
  },
  {
    label: 'Accounting & ERP',
    items: [
      { label: 'Accounts', href: '/admin/accounting', icon: 'Landmark' },
      { label: 'Expenses', href: '/admin/accounting/expenses', icon: 'TrendingDown' },
      { label: 'Suppliers', href: '/admin/accounting/suppliers', icon: 'Truck' },
    ],
  },
  {
    label: 'Analytics',
    items: [{ label: 'Reports', href: '/admin/reports', icon: 'PieChart' }],
  },
  {
    label: 'Website & Media',
    items: [
      { label: 'Website CMS', href: '/admin/cms', icon: 'Globe' },
      { label: 'Music Portfolio', href: '/admin/media/portfolio', icon: 'Music' },
      { label: 'Gallery', href: '/admin/media/gallery', icon: 'Image' },
      { label: 'Events', href: '/admin/cms/events', icon: 'CalendarDays' },
      { label: 'Blog', href: '/admin/cms/blog', icon: 'Newspaper' },
    ],
  },
  {
    label: 'Communication',
    items: [{ label: 'Notifications', href: '/admin/notifications', icon: 'Bell' }],
  },
  {
    label: 'Administration',
    items: [
      { label: 'User Management', href: '/admin/users', icon: 'UserCog' },
      { label: 'Roles & Permissions', href: '/admin/roles', icon: 'Shield' },
      { label: 'Audit Logs', href: '/admin/audit-logs', icon: 'History' },
      { label: 'Backup', href: '/admin/backup', icon: 'DatabaseBackup' },
      { label: 'Settings', href: '/admin/settings', icon: 'Settings' },
    ],
  },
];
