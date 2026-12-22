'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';

interface BlueWavesLogoProps {
  className?: string;
  compact?: boolean;
  lightText?: boolean;
}

export function BlueWavesLogo({ className, compact = false, lightText = true }: BlueWavesLogoProps) {
  return (
    <Link
      href="/"
      className={cn('inline-flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-bw-cyan rounded-lg', className)}
      aria-label="Blue Waves Music Studio Home"
    >
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-bw-navy border border-bw-cyan/30 shadow-[0_0_20px_rgba(0,102,255,0.28)] transition-transform group-hover:scale-105">
        <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="bwLogoGrad" x1="4" y1="6" x2="32" y2="30" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00D4FF" />
              <stop offset="1" stopColor="#0066FF" />
            </linearGradient>
          </defs>
          <g stroke="url(#bwLogoGrad)" strokeWidth="3" strokeLinecap="round">
            <line x1="6" y1="16" x2="6" y2="20" />
            <line x1="12" y1="10" x2="12" y2="26" />
            <line x1="18" y1="5" x2="18" y2="31" />
            <line x1="24" y1="9" x2="24" y2="27" />
            <line x1="30" y1="14" x2="30" y2="22" />
          </g>
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display text-base font-extrabold tracking-[0.12em]',
              lightText ? 'text-white' : 'text-bw-midnight'
            )}
          >
            BLUE WAVES
          </span>
          <span className="mt-0.5 text-[10px] font-medium tracking-[0.22em] text-bw-cyan uppercase">
            Music Studio
          </span>
        </span>
      )}
    </Link>
  );
}
