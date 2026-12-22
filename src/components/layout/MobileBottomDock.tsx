'use client';

import { usePathname, Link } from '@/i18n/routing';
import { Disc3, GraduationCap, Home, Images, Mic2 } from 'lucide-react';

const DOCK_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/music-production', label: 'Produce', icon: Disc3 },
  { href: '/book-studio', label: 'Book', icon: Mic2, isCenter: true },
  { href: '/courses', label: 'Courses', icon: GraduationCap },
  { href: '/gallery', label: 'Gallery', icon: Images },
] as const;

export function MobileBottomDock() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 lg:hidden"
    >
      <div className="bw-dock-glass mx-auto grid max-w-md grid-cols-5 items-center rounded-2xl px-1.5 py-1.5">
        {DOCK_ITEMS.map(({ href, label, icon: Icon, ...rest }) => {
          const isCenter = 'isCenter' in rest && rest.isCenter;
          const active = isActive(href);

          if (isCenter) {
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className="flex flex-col items-center justify-center -mt-6 active:scale-95 transition"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-bw-primary via-[#0099ff] to-bw-cyan text-white shadow-[0_0_24px_rgba(0,180,255,0.65)] ring-4 ring-bw-midnight">
                  <Icon className="h-5 w-5" strokeWidth={2.2} />
                </span>
                <span
                  className={`mt-1 text-[10px] font-semibold tracking-wide ${
                    active ? 'text-bw-cyan' : 'text-white/90'
                  }`}
                >
                  {label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[48px] flex-col items-center justify-center rounded-xl py-1 transition active:scale-95 ${
                active ? 'text-bw-cyan' : 'text-bw-muted hover:text-white'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 inset-y-0.5 rounded-xl bg-bw-cyan/12 border border-bw-cyan/25"
                />
              )}
              <Icon className="relative h-5 w-5" strokeWidth={active ? 2.2 : 1.8} />
              <span className="relative mt-0.5 text-[10px] font-medium tracking-wide">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
