'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import {
  CalendarDays,
  Disc3,
  Globe,
  GraduationCap,
  Headphones,
  Images,
  Info,
  LogIn,
  LogOut,
  Menu,
  Mic2,
  Music,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { BlueWavesLogo } from '@/components/brand/BlueWavesLogo';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { DEFAULT_ADMIN_EMAIL } from '@/lib/auth/admin-config';

const NAV_LINKS = [
  { href: '/music-production', key: 'production' },
  { href: '/recording-studio', key: 'studio' },
  { href: '/academy', key: 'academy' },
  { href: '/courses', key: 'courses' },
  { href: '/portfolio', key: 'portfolio' },
  { href: '/about', key: 'about' },
  { href: '/contact', key: 'contact' },
] as const;

const MOBILE_DIVISIONS = [
  { href: '/music-production', label: 'Production', sub: '21 Services', icon: Disc3 },
  { href: '/recording-studio', label: 'Studio', sub: '11 Services', icon: Mic2 },
  { href: '/academy', label: 'Academy', sub: '25 Courses', icon: GraduationCap },
] as const;

const MOBILE_GRID_LINKS = [
  { href: '/courses', label: 'Courses', icon: GraduationCap },
  { href: '/portfolio', label: 'Portfolio', icon: Music },
  { href: '/gallery', label: 'Gallery', icon: Images },
  { href: '/player', label: 'Audio Player', icon: Headphones },
  { href: '/artists', label: 'Artists & Faculty', icon: Users },
  { href: '/events', label: 'Workshops', icon: CalendarDays },
  { href: '/about', label: 'About Us', icon: Info },
  { href: '/contact', label: 'Contact', icon: Phone },
] as const;

export function Navbar() {
  const t = useTranslations('nav');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdminUser, setIsAdminUser] = useState(false);

  useEffect(() => {
    let active = true;
    try {
      const supabase = createSupabaseBrowserClient();
      supabase.auth.getUser().then(({ data }) => {
        if (!active || !data?.user) return;
        const em = data.user.email?.toLowerCase() ?? null;
        setUserEmail(em);
        if (em === DEFAULT_ADMIN_EMAIL) {
          setIsAdminUser(true);
        } else if (em) {
          supabase
            .from('authorized_email_roles')
            .select('role_slug')
            .ilike('email', em)
            .maybeSingle()
            .then(({ data: row }) => {
              if (!active || !row?.role_slug) return;
              const adminSlugs = ['super_admin', 'academy_admin', 'receptionist', 'accountant', 'studio_manager', 'sound_engineer'];
              if (adminSlugs.includes(row.role_slug)) setIsAdminUser(true);
            });
        }
      });
    } catch {
      // Supabase not configured in preview mode
    }
    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = async () => {
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      setUserEmail(null);
      setIsAdminUser(false);
      setOpen(false);
      router.push('/');
      router.refresh();
    } catch {
      // ignore
    }
  };

  const toggleLocale = () => {
    const next = locale === 'en' ? 'hi' : 'en';
    router.replace(pathname, { locale: next });
    setOpen(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-bw-midnight/85 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <BlueWavesLogo />

          <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition ${
                  isActive(item.href) ? 'text-bw-cyan' : 'text-bw-muted hover:text-bw-cyan'
                }`}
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
            {userEmail ? (
              <div className="flex items-center gap-2">
                {isAdminUser && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1 rounded-full border border-bw-cyan/40 bg-bw-primary/15 px-3 py-1.5 text-xs font-semibold text-bw-cyan hover:bg-bw-cyan hover:text-bw-midnight transition"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </Link>
                )}
                <span
                  title={userEmail}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-bw-primary to-bw-cyan text-xs font-bold uppercase text-white"
                >
                  {userEmail[0]}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-bw-muted hover:border-red-400/50 hover:text-red-300 transition"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="text-sm font-medium text-white/90 hover:text-bw-cyan transition"
              >
                {t('login')}
              </Link>
            )}
            <Link
              href="/book-studio"
              className="rounded-full bg-bw-primary px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(0,102,255,0.4)] transition hover:bg-bw-cyan hover:text-bw-midnight"
            >
              {t('bookStudio')}
            </Link>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href="/admission"
              className="inline-flex items-center gap-1 rounded-full border border-bw-cyan/35 bg-bw-primary/20 px-3 py-1.5 text-[11px] font-semibold text-bw-cyan transition active:scale-95"
            >
              <Sparkles className="h-3 w-3" />
              Join
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-bw-navy/80 text-white transition active:scale-95"
              aria-expanded={open}
              aria-label="Toggle navigation menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          className="fixed inset-0 top-16 z-30 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {open && (
        <div className="bw-glass fixed inset-x-3 top-[4.5rem] z-40 max-h-[calc(100dvh-10rem)] overflow-y-auto rounded-3xl p-4 shadow-[0_24px_64px_rgba(0,0,0,0.75)] lg:hidden">
          <p className="mb-2.5 px-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-bw-cyan">
            Our Divisions
          </p>
          <div className="grid grid-cols-3 gap-2">
            {MOBILE_DIVISIONS.map(({ href, label, sub, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex flex-col items-center rounded-2xl border p-3 text-center transition active:scale-95 ${
                  isActive(href)
                    ? 'border-bw-cyan/60 bg-bw-primary/25 text-white'
                    : 'border-white/10 bg-bw-midnight/75 text-white hover:border-bw-cyan/35'
                }`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-bw-primary/35 to-bw-cyan/20 text-bw-cyan">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="mt-2 text-xs font-bold leading-tight">{label}</span>
                <span className="mt-0.5 text-[10px] text-bw-muted">{sub}</span>
              </Link>
            ))}
          </div>

          <p className="mb-2 mt-4 px-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-bw-muted">
            Explore Blue Waves
          </p>
          <div className="grid grid-cols-2 gap-2">
            {MOBILE_GRID_LINKS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition active:scale-95 ${
                  isActive(href)
                    ? 'border-bw-cyan/50 bg-bw-cyan/15 text-bw-cyan'
                    : 'border-white/10 bg-white/[0.03] text-white/90 hover:border-white/25'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 text-bw-cyan" />
                <span className="truncate">{label}</span>
              </Link>
            ))}
          </div>

          <div className="mt-4 space-y-2.5 border-t border-white/10 pt-4">
            <Link
              href="/book-demo"
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bw-primary to-bw-cyan py-3 text-xs font-bold text-bw-midnight shadow-[0_0_24px_rgba(0,180,255,0.45)] transition active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4" />
              Book Free Demo Class
            </Link>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={toggleLocale}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-white active:scale-95"
              >
                <Globe className="h-3.5 w-3.5 text-bw-cyan" />
                {locale === 'en' ? 'हिंदी' : 'English'}
              </button>
              {userEmail ? (
                <div className="flex items-center gap-2">
                  {isAdminUser && (
                    <Link
                      href="/admin"
                      onClick={() => setOpen(false)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-bw-cyan/40 bg-bw-primary/20 px-3 py-2.5 text-xs font-semibold text-bw-cyan"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3 py-2.5 text-xs font-semibold text-white"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-bw-cyan/35 bg-bw-navy px-3 py-2.5 text-xs font-semibold text-white active:scale-95"
                >
                  <LogIn className="h-3.5 w-3.5 text-bw-cyan" />
                  {t('login')}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
