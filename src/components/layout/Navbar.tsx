'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import { Menu, X, Globe } from 'lucide-react';
import { BlueWavesLogo } from '@/components/brand/BlueWavesLogo';

const NAV_LINKS = [
  { href: '/music-production', key: 'production' },
  { href: '/recording-studio', key: 'studio' },
  { href: '/academy', key: 'academy' },
  { href: '/courses', key: 'courses' },
  { href: '/portfolio', key: 'portfolio' },
  { href: '/about', key: 'about' },
  { href: '/contact', key: 'contact' },
] as const;

export function Navbar() {
  const t = useTranslations('nav');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const toggleLocale = () => {
    const next = locale === 'en' ? 'hi' : 'en';
    router.replace(pathname, { locale: next });
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-bw-midnight/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BlueWavesLogo />

        <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-bw-muted transition hover:text-bw-cyan"
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-white transition hover:border-bw-cyan/60 hover:text-bw-cyan"
            aria-label="Switch language"
          >
            <Globe className="h-3.5 w-3.5" />
            {locale === 'en' ? 'हिंदी' : 'EN'}
          </button>
          <Link
            href="/login"
            className="text-sm font-medium text-white/90 hover:text-bw-cyan transition"
          >
            {t('login')}
          </Link>
          <Link
            href="/book-studio"
            className="rounded-full bg-bw-primary px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(0,102,255,0.4)] transition hover:bg-bw-cyan hover:text-bw-midnight"
          >
            {t('bookStudio')}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-lg border border-white/15 p-2 text-white lg:hidden"
          aria-expanded={open}
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-bw-navy px-4 py-5 lg:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-2 text-sm font-medium text-white hover:bg-white/5"
              >
                {t(item.key)}
              </Link>
            ))}
            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={toggleLocale}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-medium text-white"
              >
                <Globe className="h-3.5 w-3.5" />
                {locale === 'en' ? 'हिंदी' : 'English'}
              </button>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-white"
              >
                {t('login')}
              </Link>
              <Link
                href="/book-studio"
                onClick={() => setOpen(false)}
                className="rounded-full bg-bw-primary px-4 py-2 text-xs font-semibold text-white"
              >
                {t('bookStudio')}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
