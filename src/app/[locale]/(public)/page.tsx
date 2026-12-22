import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import {
  ArrowRight,
  Disc3,
  GraduationCap,
  Headphones,
  Mic2,
  Music,
  Sliders,
  CalendarDays,
  CheckCircle2,
  PlayCircle,
} from 'lucide-react';
import { HeroBannerSlider, type HeroSlide } from '@/components/media/HeroBannerSlider';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { PortfolioPlayerClient } from '@/components/media/PortfolioPlayerClient';
import { YouTubePortfolioClient } from '@/components/media/YouTubePortfolioClient';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';
import { ALL_EVENT_SERVICES } from '@/lib/cms/events-services';
import type { PortfolioVideoItem } from '@/lib/media/youtube';
import {
  getPublicCourses,
  getPublicServices,
  getPublishedArtists,
  getPublishedEvents,
  getPublishedFaculty,
  getPublishedPortfolioTracks,
  getPublishedPricingPackages,
  getPublishedStudioRooms,
  getPublishedTestimonials,
  getPublishedVideos,
} from '@/lib/cms/queries';
import { listGalleryPhotosSmart } from '@/lib/media/gallery-store';
import {
  getCourseImage,
  getServiceImage,
  HERO_DEFAULT_IMAGE,
} from '@/lib/media/catalog-images';
import { formatDateIN, formatINR } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const hero = await getTranslations('hero');
  const nav = await getTranslations('nav');
  const sec = await getTranslations('sections');
  const common = await getTranslations('common');

  const [
    prodServices,
    recServices,
    courses,
    tracks,
    artists,
    faculty,
    rooms,
    events,
    testimonials,
    packages,
    galleryPhotos,
    youtubeVideos,
  ] = await Promise.all([
    getPublicServices('production'),
    getPublicServices('recording'),
    getPublicCourses(),
    getPublishedPortfolioTracks(),
    getPublishedArtists(),
    getPublishedFaculty(),
    getPublishedStudioRooms(),
    getPublishedEvents(),
    getPublishedTestimonials(),
    getPublishedPricingPackages(),
    listGalleryPhotosSmart(),
    getPublishedVideos(),
  ]);

  const heroBgPhotos = galleryPhotos.filter((p) => p.is_hero_bg);
  const defaultSlides: HeroSlide[] = [
    { id: 'default-1', imageUrl: HERO_DEFAULT_IMAGE, alt: 'Blue Waves Music Studio control room' },
    { id: 'default-2', imageUrl: '/images/catalog/prod-mixing-mastering.jpg', alt: 'Mixing and mastering console' },
    { id: 'default-3', imageUrl: '/images/catalog/rec-vocal-booth.jpg', alt: 'Vocal recording studio booth' },
    { id: 'default-4', imageUrl: '/images/catalog/rec-band-live.jpg', alt: 'Live band recording room' },
    { id: 'default-5', imageUrl: '/images/catalog/course-keys-piano.jpg', alt: 'Piano and keyboard academy' },
  ];
  const heroSlides: HeroSlide[] =
    heroBgPhotos.length > 0
      ? [
          ...heroBgPhotos.map((p) => ({
            id: p.id,
            imageUrl: p.url,
            alt: p.title || 'Blue Waves Music Studio banner',
          })),
          ...defaultSlides.slice(0, Math.max(0, 3 - heroBgPhotos.length)),
        ]
      : defaultSlides;

  const featuredProd = prodServices.filter((s) => s.is_featured).slice(0, 6);
  const featuredRec = recServices.filter((s) => s.is_featured).slice(0, 6);
  const featuredCourses = courses.filter((c) => c.is_featured).slice(0, 6);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MusicSchool',
    name: 'Blue Waves Music Studio',
    slogan: 'Where Music Comes to Life.',
    description:
      'Professional Music Production, Recording Studio, and Music Academy.',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. PURE IMAGE-ONLY SLIDING HOME BANNER (zero text over photos) */}
      <HeroBannerSlider slides={heroSlides} />

      {/* Luxury Centered Brand Strip + Quick-Action Bar */}
      <section className="bw-glow border-b border-white/10 px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center text-center">
          <h1 className="font-poster text-[2.1rem] leading-[1.02] tracking-[0.06em] text-white sm:text-5xl lg:text-6xl">
            <span>YOUR MUSIC. YOUR DREAM.</span>{' '}
            <span className="inline-block whitespace-nowrap bg-gradient-to-r from-[#38a3ff] to-bw-cyan bg-clip-text text-transparent">
              YOUR WAVES.
            </span>
          </h1>
          <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-bw-muted sm:mt-3 sm:text-xs">
            Production · Recording Studio · Music Academy · Live Events
          </p>

          {/* 4 Icon Tiles on Mobile, Generous Luxury Pills on Desktop */}
          <div className="mt-5 grid w-full max-w-md grid-cols-4 gap-2 sm:mt-7 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-3.5">
            <Link
              href="/book-studio"
              className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-gradient-to-r from-bw-primary to-[#0099ff] px-2 py-2.5 text-white shadow-[0_6px_26px_rgba(0,102,255,0.45)] transition hover:brightness-110 active:scale-95 sm:flex-row sm:gap-2 sm:rounded-full sm:px-6 sm:py-3"
            >
              <Mic2 className="h-4 w-4 shrink-0" />
              <span className="text-[10px] font-bold leading-none sm:text-sm">
                <span className="sm:hidden">Studio</span>
                <span className="hidden sm:inline">Book Studio</span>
              </span>
            </Link>
            <Link
              href="/admission"
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-bw-cyan/45 bg-bw-navy/85 px-2 py-2.5 text-white transition hover:border-bw-cyan hover:bg-bw-cyan/15 active:scale-95 sm:flex-row sm:gap-2 sm:rounded-full sm:px-6 sm:py-3"
            >
              <GraduationCap className="h-4 w-4 shrink-0 text-bw-cyan" />
              <span className="text-[10px] font-bold leading-none sm:text-sm">
                <span className="sm:hidden">Classes</span>
                <span className="hidden sm:inline">Join Music Classes</span>
              </span>
            </Link>
            <Link
              href="/events"
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-white/20 bg-white/[0.04] px-2 py-2.5 text-white transition hover:border-bw-cyan/50 hover:text-bw-cyan active:scale-95 sm:flex-row sm:gap-2 sm:rounded-full sm:px-6 sm:py-3"
            >
              <CalendarDays className="h-4 w-4 shrink-0 text-bw-cyan" />
              <span className="text-[10px] font-bold leading-none sm:text-sm">
                <span className="sm:hidden">Events</span>
                <span className="hidden sm:inline">Live Events</span>
              </span>
            </Link>
            <Link
              href="/videos"
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-bw-cyan/30 bg-bw-cyan/10 px-2 py-2.5 text-bw-cyan transition hover:bg-bw-cyan/20 hover:text-white active:scale-95 sm:flex-row sm:gap-2 sm:rounded-full sm:px-6 sm:py-3"
            >
              <PlayCircle className="h-4 w-4 shrink-0" />
              <span className="text-[10px] font-bold leading-none sm:text-sm">
                <span className="sm:hidden">Videos</span>
                <span className="hidden sm:inline">Watch Videos</span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. THREE BUSINESS DIVISIONS — CREATIVE VISUAL CARDS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-8 text-center sm:mb-12">
          <span className="inline-flex items-center rounded-full border border-bw-cyan/30 bg-bw-navy/80 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-bw-cyan sm:text-xs">
            Create · Record · Learn · Inspire
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-4xl">
            {sec('divisions')}
          </h2>
        </div>

        <div className="grid gap-5 sm:gap-6 lg:grid-cols-3">
          {[
            {
              icon: Disc3,
              tag: '01 · Production',
              pill: '21 Services',
              image: '/images/catalog/prod-composition.jpg',
              title: 'Blue Waves Music Production',
              desc: 'Original songs, composition, arrangement, scoring, mixing, mastering, devotional music, jingles, and album production.',
              href: '/music-production',
              cta: 'Explore 21 Services',
            },
            {
              icon: Mic2,
              tag: '02 · Studio',
              pill: '11 Services',
              image: '/images/catalog/rec-vocal-booth.jpg',
              title: 'Blue Waves Recording Studio',
              desc: 'Multi-room vocal, instrument, multitrack, voice-over, dubbing, podcast, audiobook, and live band recording.',
              href: '/recording-studio',
              cta: 'Explore 11 Services',
            },
            {
              icon: GraduationCap,
              tag: '03 · Academy',
              pill: '25 Programs',
              image: '/images/catalog/course-keys-piano.jpg',
              title: 'Blue Waves Music Academy',
              desc: 'Structured vocal, Indian & Western instruments, music theory, sound engineering, DJing, and 6 DAW software courses.',
              href: '/courses',
              cta: 'Explore 25 Programs',
            },
          ].map(({ icon: Icon, tag, pill, image, title, desc, href, cta }) => (
            <Link
              key={href}
              href={href}
              className="bw-card group flex flex-col overflow-hidden rounded-3xl border border-bw-cyan/20 transition hover:border-bw-cyan/50 active:scale-[0.98]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-bw-navy">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt={title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bw-midnight via-bw-midnight/30 to-transparent"
                />
                <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-bw-cyan/40 bg-bw-midnight/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-bw-cyan backdrop-blur-md">
                  <Icon className="h-3 w-3" />
                  {tag}
                </span>
                <span className="absolute right-3.5 top-3.5 rounded-full border border-white/20 bg-bw-midnight/75 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                  {pill}
                </span>
                <h3 className="absolute bottom-3.5 left-4 right-4 font-display text-lg font-extrabold leading-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] transition group-hover:text-bw-cyan sm:text-xl">
                  {title}
                </h3>
              </div>
              <div className="flex flex-1 flex-col p-5 pt-4 sm:p-6 sm:pt-4">
                <p className="flex-1 text-xs leading-relaxed text-bw-muted sm:text-sm">{desc}</p>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-bw-cyan sm:text-sm">
                    {cta}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-bw-primary/20 text-bw-cyan transition group-hover:bg-bw-cyan group-hover:text-bw-midnight">
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. ABOUT BLUE WAVES */}
      <section className="border-y border-white/10 bg-bw-navy/40 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bw-cyan">
              Where Music Comes to Life.
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
              {sec('about')}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-bw-muted sm:text-base">
              Built as a single creative ecosystem for independent artists, students, families, and
              commercial clients, Blue Waves unifies studio booking, production workflows, and
              structured music education under one roof and one transparent platform.
            </p>
            <div className="mt-6">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-bw-cyan/40 px-5 py-2.5 text-sm font-semibold text-bw-cyan hover:bg-bw-cyan hover:text-bw-midnight transition"
              >
                {common('learnMore')} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: Sliders, title: 'Unified Platform', desc: 'Online admissions, student portal, LMS, bookings, and production tracking in one system.' },
              { icon: Headphones, title: 'Privacy-First', desc: 'Private audio/video deliverables and DPDP-aligned guardian consents for minor students.' },
              { icon: CheckCircle2, title: 'Verified Content', desc: 'Zero fabricated stats, reviews, or claims—everything published comes straight from the CMS.' },
              { icon: Music, title: 'Bilingual Access', desc: 'Designed natively for English and Hindi speakers across India with INR billing.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bw-card rounded-2xl p-5">
                <Icon className="h-5 w-5 text-bw-cyan" />
                <h3 className="mt-3 font-display text-sm font-bold text-white">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-bw-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. MUSIC PRODUCTION SERVICES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bw-cyan">Division 01</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-white">{sec('productionServices')}</h2>
          </div>
          <Link href="/music-production" className="text-sm font-semibold text-bw-cyan hover:underline">
            {common('viewAll')} ({prodServices.length}) →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {(featuredProd.length ? featuredProd : prodServices.slice(0, 6)).map((svc) => (
            <Link
              key={svc.slug}
              href={`/music-production/${svc.slug}`}
              className="bw-card group flex flex-col overflow-hidden rounded-2xl transition active:scale-[0.98]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-bw-navy">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getServiceImage(svc.slug, 'production', svc.thumbnail_url)}
                  alt={svc.name_en}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bw-midnight/85 via-transparent to-transparent"
                />
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="font-display text-base font-bold text-white transition group-hover:text-bw-cyan sm:text-lg">
                  {svc.name_en}
                </h3>
                <p className="mt-1.5 flex-1 text-xs text-bw-muted sm:mt-2 sm:text-sm">
                  {svc.short_description_en}
                </p>
                <p className="mt-4 text-xs font-semibold text-bw-cyan">
                  {svc.starting_price ? `From ${formatINR(svc.starting_price)}` : common('requestQuote')} →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. RECORDING STUDIO SERVICES */}
      <section className="border-y border-white/10 bg-bw-navy/30 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bw-cyan">Division 02</p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">{sec('recordingServices')}</h2>
            </div>
            <Link href="/recording-studio" className="text-sm font-semibold text-bw-cyan hover:underline">
              {common('viewAll')} ({recServices.length}) →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {(featuredRec.length ? featuredRec : recServices.slice(0, 6)).map((svc) => (
              <Link
                key={svc.slug}
                href="/book-studio"
                className="bw-card group flex flex-col overflow-hidden rounded-2xl transition active:scale-[0.98]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-bw-navy">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getServiceImage(svc.slug, 'recording', svc.thumbnail_url)}
                    alt={svc.name_en}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bw-midnight/85 via-transparent to-transparent"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="font-display text-base font-bold text-white transition group-hover:text-bw-cyan sm:text-lg">
                    {svc.name_en}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs text-bw-muted sm:mt-2 sm:text-sm">
                    {svc.short_description_en}
                  </p>
                  <span className="mt-4 inline-block text-xs font-semibold text-bw-cyan">
                    {nav('bookStudio')} →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. POPULAR MUSIC COURSES */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bw-cyan">Division 03</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">{sec('popularCourses')}</h2>
          </div>
          <Link href="/courses" className="text-sm font-semibold text-bw-cyan hover:underline">
            {common('viewAll')} ({courses.length}) →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {(featuredCourses.length ? featuredCourses : courses.slice(0, 6)).map((c) => (
            <Link
              key={c.slug}
              href={`/courses/${c.slug}`}
              className="bw-card group flex flex-col overflow-hidden rounded-2xl transition active:scale-[0.98]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-bw-navy">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getCourseImage(c.slug, c.category_type, c.thumbnail_url)}
                  alt={c.name_en}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bw-midnight/85 via-transparent to-transparent"
                />
                <span className="absolute left-3 top-3 rounded-full border border-bw-cyan/35 bg-bw-midnight/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-bw-cyan backdrop-blur-md">
                  {c.category_label}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="font-display text-base font-bold text-white transition group-hover:text-bw-cyan sm:text-lg">
                  {c.name_en}
                </h3>
                <p className="mt-1.5 flex-1 text-xs text-bw-muted sm:mt-2 sm:text-sm">
                  {c.short_description_en}
                </p>
                <p className="mt-4 text-xs font-semibold text-bw-cyan">{common('learnMore')} →</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. WATCH & LISTEN — YOUTUBE PORTFOLIO & AUDIO */}
      <section className="border-y border-white/10 bg-bw-navy/40 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-12">
          <div>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bw-cyan">
                  Our Work Showcase
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                  Watch &amp; Listen — YouTube Portfolio
                </h2>
              </div>
              <Link href="/videos" className="text-sm font-semibold text-bw-cyan hover:underline">
                {common('viewAll')} →
              </Link>
            </div>
            <YouTubePortfolioClient
              videos={(youtubeVideos as PortfolioVideoItem[]).slice(0, 6)}
            />
          </div>

          {tracks.length > 0 && (
            <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                  {sec('featuredPortfolio')}
                </h3>
                <Link href="/portfolio" className="text-sm font-semibold text-bw-cyan hover:underline">
                  {common('viewAll')} →
                </Link>
              </div>
              <PortfolioPlayerClient tracks={tracks.slice(0, 6)} />
            </div>
          )}
        </div>
      </section>

      {/* 7B. ALL TYPES OF EVENTS SERVICES */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bw-cyan">
              All Types of Events
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
              Live Events, Shows &amp; Sound Services
            </h2>
          </div>
          <Link href="/events" className="text-sm font-semibold text-bw-cyan hover:underline">
            {common('viewAll')} ({ALL_EVENT_SERVICES.length}) →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {ALL_EVENT_SERVICES.slice(0, 4).map((ev) => (
            <Link
              key={ev.slug}
              href="/events"
              className="bw-card group flex flex-col overflow-hidden rounded-2xl transition active:scale-[0.98]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-bw-navy">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ev.image}
                  alt={ev.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bw-midnight/85 via-transparent to-transparent"
                />
                <span className="absolute left-3 top-3 rounded-full border border-bw-cyan/40 bg-bw-midnight/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-bw-cyan backdrop-blur-md">
                  {ev.tag}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-display text-sm font-bold text-white transition group-hover:text-bw-cyan">
                  {ev.title}
                </h3>
                <p className="mt-1 flex-1 text-xs text-bw-muted">{ev.shortDesc}</p>
                <span className="mt-3 text-xs font-semibold text-bw-cyan">Book Event →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. ARTISTS, FACULTY, FACILITIES, PERFORMANCES, WORKSHOPS, TESTIMONIALS & PRICING */}
      <section className="mx-auto max-w-7xl space-y-20 px-4 py-20 sm:px-6 lg:px-8">
        {/* Artists & Faculty */}
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">{sec('artists')}</h2>
              <Link href="/artists" className="text-xs font-semibold text-bw-cyan hover:underline">{common('viewAll')} →</Link>
            </div>
            {artists.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {artists.slice(0, 4).map((a) => (
                  <div key={a.id} className="bw-card rounded-xl p-5">
                    <p className="font-semibold text-white">{a.name}</p>
                    <p className="text-xs text-bw-cyan">{a.role_label}</p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyCmsState title="Artists Directory Ready" description={common('noContentYet')} actionLabel="View Artists Page" actionHref="/artists" />
            )}
          </div>

          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">{sec('faculty')}</h2>
              <Link href="/faculty" className="text-xs font-semibold text-bw-cyan hover:underline">{common('viewAll')} →</Link>
            </div>
            {faculty.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {faculty.slice(0, 4).map((f) => (
                  <div key={f.id} className="bw-card rounded-xl p-5">
                    <p className="font-semibold text-white">{f.full_name}</p>
                    <p className="text-xs text-bw-cyan">{f.specialization}</p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyCmsState title="Faculty Profiles Ready" description={common('noContentYet')} actionLabel="View Faculty Page" actionHref="/faculty" />
            )}
          </div>
        </div>

        {/* Live Uploaded Studio Gallery */}
        {galleryPhotos.length > 0 && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">Studio Gallery</h2>
              <Link href="/gallery" className="text-xs font-semibold text-bw-cyan hover:underline">{common('viewAll')} ({galleryPhotos.length}) →</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {galleryPhotos.slice(0, 6).map((photo) => (
                <Link key={photo.id} href="/gallery" className="bw-card group overflow-hidden rounded-2xl transition">
                  <div className="aspect-[16/10] overflow-hidden bg-bw-navy">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.url} alt={photo.title} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-bw-cyan">{photo.category}</p>
                    <p className="mt-1 font-display text-sm font-bold text-white">{photo.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Studio Facilities */}
        <div>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-white">{sec('facilities')}</h2>
            <Link href="/facilities" className="text-xs font-semibold text-bw-cyan hover:underline">{common('viewAll')} →</Link>
          </div>
          {rooms.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-3">
              {rooms.slice(0, 3).map((room) => (
                <div key={room.id} className="bw-card rounded-2xl p-6">
                  <h3 className="font-display text-lg font-bold text-white">{room.name_en}</h3>
                  <p className="mt-2 text-sm text-bw-muted">{room.description_en}</p>
                  {room.hourly_rate && (
                    <p className="mt-4 text-xs font-semibold text-bw-cyan tabular-nums">
                      {formatINR(room.hourly_rate)} / hr
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyCmsState title="Studio Rooms Configured via CMS" description="Verified room specs, acoustic details, equipment lists, and hourly/half-day/full-day rates appear here once published." actionLabel="View Facilities" actionHref="/facilities" />
          )}
        </div>

        {/* Events & Pricing */}
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">{sec('workshops')}</h2>
              <Link href="/events" className="text-xs font-semibold text-bw-cyan hover:underline">{common('viewAll')} →</Link>
            </div>
            {events.length > 0 ? (
              <div className="space-y-3">
                {events.slice(0, 3).map((ev) => (
                  <div key={ev.id} className="bw-card flex items-start gap-4 rounded-xl p-5">
                    <CalendarDays className="mt-0.5 h-5 w-5 text-bw-cyan" />
                    <div>
                      <p className="font-semibold text-white">{ev.title_en}</p>
                      <p className="text-xs text-bw-muted">{formatDateIN(ev.start_at)} · {ev.venue || 'TBA'}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyCmsState title="No Upcoming Workshops Scheduled" description={common('noContentYet')} />
            )}
          </div>

          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">{sec('pricing')}</h2>
              <Link href="/pricing" className="text-xs font-semibold text-bw-cyan hover:underline">{common('viewAll')} →</Link>
            </div>
            {packages.length > 0 ? (
              <div className="space-y-3">
                {packages.slice(0, 3).map((pkg) => (
                  <div key={pkg.id} className="bw-card flex items-center justify-between rounded-xl p-5">
                    <div>
                      <p className="font-semibold text-white">{pkg.name_en}</p>
                      <p className="text-xs text-bw-muted">{pkg.description_en}</p>
                    </div>
                    <p className="text-sm font-bold text-bw-cyan tabular-nums">
                      {pkg.is_custom_quote ? 'Custom' : formatINR(pkg.price)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyCmsState title="Transparent Packages Managed in CMS" description="Studio, production, and academy fee packages will be displayed here once confirmed and published by the studio owner." actionLabel="View Pricing Page" actionHref="/pricing" />
            )}
          </div>
        </div>

        {/* Verified Testimonials (only shows real verified reviews) */}
        {testimonials.length > 0 && (
          <div>
            <h2 className="mb-6 text-center font-display text-3xl font-extrabold text-white">{sec('testimonials')}</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <blockquote key={t.id} className="bw-card rounded-2xl p-6">
                  <p className="text-sm leading-relaxed text-white/90">&ldquo;{t.quote_en}&rdquo;</p>
                  <footer className="mt-4 text-xs text-bw-cyan">
                    {t.author_name} {t.author_role ? `· ${t.author_role}` : ''}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 9. CONTACT & ENQUIRY FORM */}
      <section className="bw-glow border-t border-white/10 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bw-cyan">
              Connect With Us
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-white">
              {sec('contactForm')}
            </h2>
          </div>
          <div className="bw-card rounded-3xl p-6 sm:p-10">
            <EnquiryForm defaultType="general" source="homepage" />
          </div>
        </div>
      </section>
    </>
  );
}
