'use client';

import type { CSSProperties } from 'react';

const BARS = [
  0.28, 0.45, 0.72, 0.55, 0.9, 0.65, 0.4, 0.78, 0.95, 0.6,
  0.38, 0.7, 0.85, 0.5, 0.98, 0.72, 0.48, 0.82, 0.62, 0.35,
  0.76, 0.92, 0.58, 0.42, 0.84, 0.68, 0.36, 0.74, 0.52, 0.3,
  0.64, 0.88, 0.5, 0.44, 0.72, 0.32,
];

export function HeroWaveform() {
  return (
    <div
      className="pointer-events-none flex h-24 w-full max-w-2xl items-center justify-center gap-1.5 opacity-60 sm:h-28 sm:gap-2"
      aria-hidden="true"
    >
      {BARS.map((height, idx) => (
        <span
          key={idx}
          className="wave-bar w-1 rounded-full bg-gradient-to-b from-bw-cyan via-bw-primary to-bw-cyan/40 sm:w-1.5"
          style={
            {
              height: `${Math.round(height * 100)}%`,
              '--wave-dur': `${1.8 + (idx % 5) * 0.32}s`,
              '--wave-delay': `${(idx % 7) * 0.14}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
