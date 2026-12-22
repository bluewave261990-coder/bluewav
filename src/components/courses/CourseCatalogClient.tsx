'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/i18n/routing';
import { Search, ArrowRight, Laptop, Music } from 'lucide-react';
import type { CourseItem } from '@/lib/cms/catalog';
import { getCourseImage } from '@/lib/media/catalog-images';
import { formatINR } from '@/lib/format';

export function CourseCatalogClient({ courses }: { courses: CourseItem[] }) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'music' | 'software_daw'>('all');
  const [modeFilter, setModeFilter] = useState<'all' | 'offline' | 'online' | 'hybrid'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      if (typeFilter !== 'all' && c.category_type !== typeFilter) return false;
      if (modeFilter !== 'all' && !c.learning_modes.includes(modeFilter)) return false;
      if (
        q &&
        !c.name_en.toLowerCase().includes(q) &&
        !c.category_label.toLowerCase().includes(q) &&
        !c.short_description_en.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [courses, search, typeFilter, modeFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-bw-navy/60 p-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bw-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guitar, vocals, FL Studio, tabla..."
            aria-label="Search courses"
            className="w-full rounded-xl border border-white/15 bg-bw-midnight pl-10 pr-4 py-2 text-sm text-white placeholder:text-bw-muted/60 focus:border-bw-cyan focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', 'music', 'software_daw'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                typeFilter === t
                  ? 'bg-bw-primary text-white'
                  : 'border border-white/15 text-bw-muted hover:text-white'
              }`}
            >
              {t === 'all' ? 'All Programs' : t === 'music' ? 'Music & Instruments' : 'DAW Software'}
            </button>
          ))}
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value as typeof modeFilter)}
            aria-label="Filter by learning mode"
            className="rounded-full border border-white/15 bg-bw-midnight px-3 py-1.5 text-xs text-white focus:border-bw-cyan focus:outline-none"
          >
            <option value="all">All Modes</option>
            <option value="offline">Offline</option>
            <option value="online">Online</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>
      </div>

      <p className="text-xs text-bw-muted">
        Showing <span className="font-semibold text-white">{filtered.length}</span> of {courses.length} configurable programs
      </p>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {filtered.map((course) => (
          <Link
            key={course.slug}
            href={`/courses/${course.slug}`}
            className="bw-card group flex flex-col overflow-hidden rounded-2xl transition active:scale-[0.98]"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-bw-navy">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getCourseImage(course.slug, course.category_type, course.thumbnail_url)}
                alt={course.name_en}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bw-midnight/85 via-transparent to-transparent"
              />
              <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-bw-cyan/35 bg-bw-midnight/80 px-2.5 py-0.5 text-[10px] font-semibold text-bw-cyan backdrop-blur-md">
                {course.category_type === 'software_daw' ? (
                  <Laptop className="h-3 w-3" />
                ) : (
                  <Music className="h-3 w-3" />
                )}
                {course.category_label}
              </span>
              <span className="absolute right-3 top-3 rounded-full bg-bw-midnight/75 px-2 py-0.5 font-mono text-[10px] text-white/85 backdrop-blur-md">
                {course.course_code}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <h3 className="font-display text-base font-bold text-white transition group-hover:text-bw-cyan sm:text-lg">
                {course.name_en}
              </h3>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-bw-muted sm:mt-2 sm:text-sm">
                {course.short_description_en}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs sm:mt-5 sm:pt-4">
                <span className="text-bw-muted tabular-nums">
                  {course.monthly_fee
                    ? `${formatINR(course.monthly_fee)} / mo`
                    : 'Fees configured in CMS'}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-bw-cyan">
                  Details <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
