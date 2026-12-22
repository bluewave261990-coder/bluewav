'use client';

import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { GalleryPhotoRecord } from '@/lib/media/local-gallery';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';

export function PublicGalleryClient({ photos }: { photos: GalleryPhotoRecord[] }) {
  const [category, setCategory] = useState('All');
  const [active, setActive] = useState<GalleryPhotoRecord | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(photos.map((p) => p.category)))],
    [photos]
  );

  const filtered = useMemo(
    () => (category === 'All' ? photos : photos.filter((p) => p.category === category)),
    [photos, category]
  );

  if (photos.length === 0) {
    return (
      <EmptyCmsState
        title="No photos uploaded yet"
        description="Upload your real studio rooms, recording sessions, academy classes, and event photos from the Admin Gallery Manager to display them here instantly."
        actionLabel="Upload Photos in Admin"
        actionHref="/admin/media/gallery"
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              category === cat
                ? 'bg-bw-primary text-white'
                : 'border border-white/15 text-bw-muted hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((photo) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActive(photo)}
            className="bw-card group overflow-hidden rounded-2xl text-left transition"
          >
            <div className="aspect-[16/10] overflow-hidden bg-bw-navy">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={photo.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>
            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-bw-cyan">
                {photo.category}
              </p>
              <p className="mt-1 font-display text-base font-bold text-white">{photo.title}</p>
              {photo.caption && <p className="mt-1 text-xs text-bw-muted">{photo.caption}</p>}
            </div>
          </button>
        ))}
      </div>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setActive(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl border border-white/15 bg-bw-navy p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActive(null)}
              aria-label="Close lightbox"
              className="absolute right-3 top-3 rounded-full bg-black/60 p-2 text-white hover:bg-bw-primary"
            >
              <X className="h-5 w-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.url}
              alt={active.title}
              className="mx-auto max-h-[75vh] w-auto rounded-xl object-contain"
            />
            <div className="mt-3 text-center">
              <p className="font-display text-lg font-bold text-white">{active.title}</p>
              {active.caption && <p className="mt-1 text-xs text-bw-muted">{active.caption}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
