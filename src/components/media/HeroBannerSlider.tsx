'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/routing';
import { ChevronLeft, ChevronRight, Music, Sparkles } from 'lucide-react';
import { HeroWaveform } from './HeroWaveform';

export interface HeroSlide {
  id: string;
  imageUrl: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  badge?: string;
}

interface HeroBannerSliderProps {
  slides: HeroSlide[];
  bookStudioLabel: string;
  joinAcademyLabel: string;
  bookDemoLabel: string;
  listenWorkLabel: string;
}

const AUTO_MS = 5200;

export function HeroBannerSlider({
  slides,
  bookStudioLabel,
  joinAcademyLabel,
  bookDemoLabel,
  listenWorkLabel,
}: HeroBannerSliderProps) {
  const safeSlides = slides.length > 0 ? slides : [];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = safeSlides.length;

  const goTo = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count]
  );

  const nextSlide = useCallback(() => goTo(index + 1), [goTo, index]);
  const prevSlide = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((curr) => (curr + 1) % count);
    }, AUTO_MS);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null && count > 1) {
      const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
      const diff = touchStartX.current - endX;
      if (Math.abs(diff) > 45) {
        if (diff > 0) nextSlide();
        else prevSlide();
      }
    }
    touchStartX.current = null;
    setPaused(false);
  };

  const activeSlide = safeSlides[index] ?? safeSlides[0];
  if (!activeSlide) return null;

  return (
    <section
      aria-label="Featured Home Banner"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden border-b border-bw-cyan/20 bg-bw-midnight px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-12 lg:px-8 lg:pb-16 lg:pt-14"
    >
      {/* Vivid Multi-Slide Background Images */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {safeSlides.map((slide, i) => {
          const isActive = i === index;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.imageUrl}
                alt=""
                className={`h-full w-full object-cover transition-transform duration-[5500ms] ease-out ${
                  isActive ? 'scale-105 opacity-65 sm:opacity-70' : 'scale-100 opacity-0'
                }`}
              />
            </div>
          );
        })}
        {/* Balanced cinematic gradient so photography stays vibrant AND text pops */}
        <div className="absolute inset-0 bg-gradient-to-b from-bw-midnight/75 via-bw-midnight/45 to-bw-midnight" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(0,102,255,0.22),transparent_65%)]" />
      </div>

      {/* Desktop Prev/Next Arrows */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous banner slide"
            className="hidden sm:flex absolute left-4 top-1/2 z-20 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-bw-midnight/60 text-white backdrop-blur-md transition hover:border-bw-cyan hover:text-bw-cyan lg:left-7"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next banner slide"
            className="hidden sm:flex absolute right-4 top-1/2 z-20 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-bw-midnight/60 text-white backdrop-blur-md transition hover:border-bw-cyan hover:text-bw-cyan lg:right-7"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      {/* Content */}
      <div className="relative z-10 mx-auto flex min-h-[400px] max-w-5xl flex-col items-center justify-center text-center sm:min-h-[470px]">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-bw-cyan/45 bg-bw-midnight/70 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-bw-cyan backdrop-blur-md sm:px-4 sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            {activeSlide.eyebrow}
          </span>
          {count > 1 && (
            <span className="rounded-full border border-white/20 bg-bw-midnight/70 px-2.5 py-1 text-[10px] font-mono font-semibold text-white/90 backdrop-blur-md">
              {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          )}
        </div>

        <h1 className="mt-4 font-poster text-[2.95rem] leading-[0.94] tracking-wide text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] sm:mt-6 sm:text-7xl lg:text-8xl">
          {activeSlide.title}
        </h1>

        <p className="mt-3 font-display text-base font-bold text-bw-cyan drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] sm:mt-4 sm:text-2xl">
          {activeSlide.subtitle}
        </p>

        <p className="mt-3 max-w-2xl text-xs leading-relaxed text-white/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:mt-4 sm:text-base">
          {activeSlide.description}
        </p>

        {/* Thumb-friendly 2x2 CTA Grid on Mobile */}
        <div className="mt-6 grid w-full max-w-md grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-4">
          <Link
            href="/book-studio"
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-bw-primary to-[#0099ff] px-4 py-3 text-xs font-bold text-white shadow-[0_0_28px_rgba(0,102,255,0.55)] transition hover:brightness-110 active:scale-[0.97] sm:px-6 sm:text-sm"
          >
            {bookStudioLabel}
          </Link>
          <Link
            href="/admission"
            className="inline-flex items-center justify-center rounded-full border border-bw-cyan/60 bg-bw-midnight/75 px-4 py-3 text-xs font-bold text-white backdrop-blur-md transition hover:bg-bw-cyan hover:text-bw-midnight active:scale-[0.97] sm:px-6 sm:text-sm"
          >
            {joinAcademyLabel}
          </Link>
          <Link
            href="/book-demo"
            className="inline-flex items-center justify-center rounded-full border border-white/30 bg-bw-midnight/65 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-bw-cyan hover:text-bw-cyan active:scale-[0.97] sm:px-6 sm:py-3 sm:text-sm"
          >
            {bookDemoLabel}
          </Link>
          <Link
            href="/player"
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-bw-cyan/35 bg-bw-cyan/15 px-4 py-2.5 text-xs font-semibold text-bw-cyan backdrop-blur-md transition hover:bg-bw-cyan/25 hover:text-white active:scale-[0.97] sm:px-5 sm:py-3 sm:text-sm"
          >
            <Music className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            {listenWorkLabel}
          </Link>
        </div>

        {/* Slide Indicator Dots + Subtle Swipe Hint */}
        {count > 1 && (
          <div className="mt-6 flex items-center gap-2 sm:mt-8" role="tablist" aria-label="Banner slides">
            {safeSlides.map((slide, i) => {
              const active = i === index;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show slide ${i + 1}`}
                  onClick={() => goTo(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active
                      ? 'w-8 bg-gradient-to-r from-bw-primary to-bw-cyan shadow-[0_0_12px_rgba(0,212,255,0.8)]'
                      : 'w-2 bg-white/35 hover:bg-white/65'
                  }`}
                />
              );
            })}
          </div>
        )}

        <div className="mt-6 flex w-full justify-center opacity-80 sm:mt-8">
          <HeroWaveform />
        </div>
      </div>
    </section>
  );
}
