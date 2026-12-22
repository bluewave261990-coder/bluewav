interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
}

const HEADER_BARS = [
  { h: 'h-4', d: '0s', dur: '1.8s' },
  { h: 'h-8', d: '0.2s', dur: '2.1s' },
  { h: 'h-5', d: '0.35s', dur: '1.6s' },
  { h: 'h-10', d: '0.15s', dur: '2.3s' },
  { h: 'h-6', d: '0.45s', dur: '1.9s' },
  { h: 'h-9', d: '0.25s', dur: '2.2s' },
  { h: 'h-4', d: '0.5s', dur: '1.7s' },
];

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <section className="bw-glow relative overflow-hidden border-b border-white/10 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-6 flex items-end gap-1 opacity-30 sm:right-10 sm:top-10 sm:gap-1.5"
      >
        {HEADER_BARS.map((bar, i) => (
          <span
            key={i}
            style={
              {
                '--wave-delay': bar.d,
                '--wave-dur': bar.dur,
              } as React.CSSProperties
            }
            className={`wave-bar w-1 rounded-full bg-gradient-to-t from-bw-primary to-bw-cyan sm:w-1.5 ${bar.h}`}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        <span className="inline-flex items-center rounded-full border border-bw-cyan/30 bg-bw-navy/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-bw-cyan sm:text-xs">
          {eyebrow}
        </span>
        <h1 className="mt-3.5 max-w-3xl font-display text-[2rem] font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-bw-muted sm:mt-4 sm:text-base">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}
