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

const AUTO_MS = 4500;

/**
 * Pure, clean, image-only sliding Home Banner.
 * Framed like a sleek flagship music app on mobile (rounded glow card)
 * and full-bleed cinematic widescreen on desktop. Zero text over photography.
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
      className="bg-bw-midnight px-3 pt-3 pb-1 sm:px-0 sm:pt-0 sm:pb-0"
    >
      <div className="relative mx-auto aspect-[16/10] max-h-[540px] w-full overflow-hidden rounded-2xl border border-bw-cyan/25 bg-bw-navy shadow-[0_14px_40px_rgba(0,0,0,0.55),0_0_32px_rgba(0,102,255,0.18)] sm:aspect-[21/9] sm:rounded-none sm:border-x-0 sm:border-t-0 sm:shadow-none">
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
                className={`h-full w-full object-cover transition-transform duration-[4800ms] ease-out ${
                  isActive ? 'scale-[1.03]' : 'scale-100'
                }`}
              />
            </div>
          );
        })}

        {/* Soft bottom vignette feather so image blends effortlessly into the page */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 bg-gradient-to-t from-bw-midnight/85 via-bw-midnight/30 to-transparent sm:h-20"
        />

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous banner image"
              className="hidden sm:flex absolute left-4 top-1/2 z-20 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition hover:border-bw-cyan hover:text-bw-cyan"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next banner image"
              className="hidden sm:flex absolute right-4 top-1/2 z-20 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition hover:border-bw-cyan hover:text-bw-cyan"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div
              className="absolute bottom-2.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5"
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
                        ? 'w-6 bg-bw-cyan shadow-[0_0_8px_rgba(0,212,255,0.9)]'
                        : 'w-1.5 bg-white/50 hover:bg-white/85'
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
