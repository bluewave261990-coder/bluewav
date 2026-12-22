'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface HeroSlide {
  id: string;
  imageUrl: string;
  alt: string;
}

interface HeroBannerSliderProps {
  slides: HeroSlide[];
}

const AUTO_MS = 4800;

/**
 * Pure, clean, image-only sliding Home Banner.
 * Framing preserves glowing ceiling LEDs and instruments on desktop & mobile.
 * Zero text, headings, or buttons overlaid on the photography.
 */
export function HeroBannerSlider({ slides }: HeroBannerSliderProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const count = slides.length;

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
      if (Math.abs(diff) > 40) {
        if (diff > 0) nextSlide();
        else prevSlide();
      }
    }
    touchStartX.current = null;
    setPaused(false);
  };

  if (count === 0) return null;

  return (
    <section
      aria-label="Home Banner"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="bg-bw-midnight px-3 pt-3 sm:px-6 sm:pt-5 lg:px-8 lg:pt-6"
    >
      <div className="relative mx-auto aspect-[16/10] w-full max-w-7xl overflow-hidden rounded-2xl border border-bw-cyan/25 bg-bw-navy shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_48px_rgba(0,102,255,0.16)] sm:aspect-[16/7] sm:rounded-3xl lg:h-[520px] lg:aspect-auto">
        {slides.map((slide, i) => {
          const isActive = i === index;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.imageUrl}
                alt={slide.alt}
                className={`h-full w-full object-cover object-[50%_28%] transition-transform duration-[5000ms] ease-out ${
                  isActive ? 'scale-[1.03]' : 'scale-100'
                }`}
              />
            </div>
          );
        })}

        {/* Subtle cinematic top & bottom edge feather */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-bw-midnight/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-bw-midnight/85 via-bw-midnight/25 to-transparent"
        />

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous banner image"
              className="hidden sm:flex absolute left-4 top-1/2 z-20 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-bw-midnight/55 text-white backdrop-blur-md transition hover:border-bw-cyan hover:bg-bw-midnight/80 hover:text-bw-cyan"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next banner image"
              className="hidden sm:flex absolute right-4 top-1/2 z-20 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-bw-midnight/55 text-white backdrop-blur-md transition hover:border-bw-cyan hover:bg-bw-midnight/80 hover:text-bw-cyan"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div
              className="absolute bottom-3.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2"
              role="tablist"
              aria-label="Banner slides"
            >
              {slides.map((slide, i) => {
                const active = i === index;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Slide ${i + 1}`}
                    onClick={() => goTo(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      active
                        ? 'w-7 bg-bw-cyan shadow-[0_0_10px_rgba(0,212,255,0.95)]'
                        : 'w-1.5 bg-white/55 hover:bg-white'
                    }`}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
