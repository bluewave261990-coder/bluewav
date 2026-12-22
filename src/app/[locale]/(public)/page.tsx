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
  Sparkles,
  CalendarDays,
  CheckCircle2,
} from 'lucide-react';
import { HeroWaveform } from '@/components/media/HeroWaveform';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { PortfolioPlayerClient } from '@/components/media/PortfolioPlayerClient';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';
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
  ]);

  const heroBgPhoto = galleryPhotos.find((p) => p.is_hero_bg);
  const heroBgUrl = heroBgPhoto?.url || HERO_DEFAULT_IMAGE;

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

      {/* 1. CINEMATIC HERO */}
      <section className="bw-glow relative overflow-hidden border-b border-white/10 px-4 py-14 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroBgUrl}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bw-midnight/80 via-bw-midnight/65 to-bw-midnight"
            aria-hidden="true"
          />
        </>
        <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-bw-cyan/30 bg-bw-navy/80 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-bw-cyan sm:px-4 sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            {hero('eyebrow')}
          </span>

          <h1 className="mt-5 font-poster text-[3.1rem] leading-[0.94] tracking-wide text-white sm:mt-7 sm:text-7xl lg:text-8xl">
            {hero('title')}
          </h1>

          <p className="mt-4 font-display text-base font-semibold text-bw-cyan sm:mt-5 sm:text-2xl">
            {hero('subtitle')}
          </p>

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-bw-muted sm:mt-5 sm:text-base">
            {hero('description')}
          </p>

          <div className="mt-7 grid w-full max-w-md grid-cols-2 gap-2.5 sm:mt-9 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-4">
            <Link
              href="/book-studio"
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-bw-primary to-[#0099ff] px-4 py-3 text-xs font-bold text-white shadow-[0_0_28px_rgba(0,102,255,0.45)] transition hover:bg-bw-cyan hover:text-bw-midnight active:scale-[0.97] sm:px-6 sm:text-sm"
            >
              {nav('bookStudio')}
            </Link>
            <Link
              href="/admission"
              className="inline-flex items-center justify-center rounded-full border border-bw-cyan/50 bg-bw-navy/80 px-4 py-3 text-xs font-bold text-white transition hover:bg-bw-cyan hover:text-bw-midnight active:scale-[0.97] sm:px-6 sm:text-sm"
            >
              {nav('joinAcademy')}
            </Link>
            <Link
              href="/book-demo"
              className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-bw-cyan hover:text-bw-cyan active:scale-[0.97] sm:px-6 sm:py-3 sm:text-sm"
            >
              {nav('bookDemo')}
            </Link>
            <Link
              href="/player"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-bw-cyan/25 bg-bw-cyan/10 px-4 py-2.5 text-xs font-semibold text-bw-cyan transition hover:bg-bw-cyan/20 hover:text-white active:scale-[0.97] sm:border-transparent sm:bg-transparent sm:px-5 sm:py-3 sm:text-sm"
            >
              <Music className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              {nav('listenWork')}
            </Link>
          </div>

          <div className="mt-9 flex w-full justify-center sm:mt-12">
            <HeroWaveform />
          </div>
        </div>
      </section>

      {/* 2. THREE BUSINESS DIVISIONS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-8 text-center sm:mb-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bw-cyan sm:text-xs">
            Create · Record · Learn · Inspire
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-4xl">
            {sec('divisions')}
          </h2>
        </div>

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
          {[
            {
              icon: Disc3,
              title: 'Blue Waves Music Production',
              desc: 'Original songs, composition, arrangement, scoring, mixing, mastering, devotional music, jingles, and album production.',
              href: '/music-production',
              cta: 'Explore 21 Services',
            },
            {
              icon: Mic2,
              title: 'Blue Waves Recording Studio',
              desc: 'Multi-room vocal, instrument, multitrack, voice-over, dubbing, podcast, audiobook, and live band recording.',
              href: '/recording-studio',
              cta: 'Explore 11 Services',
            },
            {
              icon: GraduationCap,
              title: 'Blue Waves Music Academy',
              desc: 'Structured vocal, Indian & Western instruments, music theory, sound engineering, DJing, and 6 DAW software courses.',
              href: '/courses',
              cta: 'Explore 25 Programs',
            },
          ].map(({ icon: Icon, title, desc, href, cta }) => (
            <Link
              key={href}
              href={href}
              className="bw-card group flex flex-col rounded-2xl p-5 transition active:scale-[0.98] sm:rounded-3xl sm:p-8"
            >
              <div className="flex items-center gap-3.5 sm:block">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-bw-primary/30 to-bw-cyan/15 text-bw-cyan shadow-[0_0_16px_rgba(0,180,255,0.2)] sm:h-12 sm:w-12">
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-white transition group-hover:text-bw-cyan sm:mt-6 sm:text-xl">
                  {title}
                </h3>
              </div>
              <p className="mt-3 flex-1 text-xs leading-relaxed text-bw-muted sm:text-sm">{desc}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-bw-cyan sm:mt-6 sm:text-sm">
                {cta} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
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

      {/* 7. FEATURED MUSIC PORTFOLIO */}
      <section className="border-y border-white/10 bg-bw-navy/40 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-extrabold text-white">{sec('featuredPortfolio')}</h2>
            <Link href="/portfolio" className="text-sm font-semibold text-bw-cyan hover:underline">
              {common('viewAll')} →
            </Link>
          </div>
          <PortfolioPlayerClient tracks={tracks.slice(0, 6)} />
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
