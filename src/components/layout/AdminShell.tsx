'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Link, usePathname } from '@/i18n/routing';
import { ADMIN_SIDEBAR_GROUPS } from '@/lib/cms/catalog';
import { BlueWavesLogo } from '@/components/brand/BlueWavesLogo';
import { ChevronDown, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [navFilter, setNavFilter] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const saved = window.localStorage.getItem('bw-admin-theme');
    if (saved === 'light' || saved === 'dark') setTheme(saved);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    window.localStorage.setItem('bw-admin-theme', next);
  };

  const isLight = theme === 'light';
  const query = navFilter.trim().toLowerCase();

  return (
    <div
      data-admin-theme={theme}
      className={cn(
        'flex min-h-screen transition-colors',
        isLight ? 'bg-[#F4F7FB] text-[#080D18]' : 'bg-bw-midnight text-white'
      )}
    >
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* 47-Item Collapsible Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r transition-transform lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          isLight
            ? 'border-[#DCE5F2] bg-white text-[#080D18]'
            : 'border-white/10 bg-bw-navy text-white'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-current/10 px-4">
          <BlueWavesLogo lightText={!isLight} />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 opacity-50" />
            <input
              type="search"
              value={navFilter}
              onChange={(e) => setNavFilter(e.target.value)}
              placeholder="Filter modules..."
              aria-label="Filter admin modules"
              className={cn(
                'w-full rounded-lg border py-1.5 pl-8 pr-3 text-xs focus:border-bw-primary focus:outline-none',
                isLight ? 'border-[#DCE5F2] bg-[#F4F7FB]' : 'border-white/15 bg-bw-midnight'
              )}
            />
          </div>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-3 pb-6" aria-label="Admin sidebar">
          {ADMIN_SIDEBAR_GROUPS.map((group) => {
            const visibleItems = query
              ? group.items.filter((i) => i.label.toLowerCase().includes(query))
              : group.items;
            if (visibleItems.length === 0) return null;
            const isClosed = !query && Boolean(collapsed[group.label]);

            return (
              <div key={group.label}>
                <button
                  type="button"
                  onClick={() =>
                    setCollapsed((prev) => ({ ...prev, [group.label]: !prev[group.label] }))
                  }
                  className="flex w-full items-center justify-between px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider opacity-60 hover:opacity-100"
                >
                  <span>{group.label}</span>
                  <ChevronDown className={cn('h-3.5 w-3.5 transition', isClosed && '-rotate-90')} />
                </button>
                {!isClosed && (
                  <ul className="mt-0.5 space-y-0.5">
                    {visibleItems.map((item) => {
                      const active = pathname === item.href;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setSidebarOpen(false)}
                            className={cn(
                              'block rounded-lg px-3 py-1.5 text-xs font-medium transition',
                              active
                                ? 'bg-bw-primary text-white'
                                : isLight
                                ? 'text-[#2D3748] hover:bg-[#EDF2F7]'
                                : 'text-bw-muted hover:bg-white/5 hover:text-white'
                            )}
                          >
                            {item.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={cn(
            'sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b px-4 sm:px-6 backdrop-blur-xl',
            isLight ? 'border-[#DCE5F2] bg-white/90' : 'border-white/10 bg-bw-midnight/90'
          )}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-current/15 p-2 lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-wider text-bw-primary">
              Unified Control Panel
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="hidden rounded-full border border-current/15 px-3 py-1.5 text-xs font-medium sm:inline-flex"
            >
              View Website
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex items-center gap-1.5 rounded-full border border-current/15 px-3 py-1.5 text-xs font-medium"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
