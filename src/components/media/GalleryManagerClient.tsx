'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { GalleryPhotoRecord } from '@/lib/media/local-gallery';

const CATEGORIES = [
  'Studio Rooms',
  'Recording Sessions',
  'Music Academy',
  'Workshops & Events',
  'Artists & Faculty',
  'Equipment',
] as const;

export function GalleryManagerClient({
  initialPhotos,
}: {
  initialPhotos: GalleryPhotoRecord[];
}) {
  const [photos, setPhotos] = useState<GalleryPhotoRecord[]>(initialPhotos);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('Studio Rooms');
  const [caption, setCaption] = useState('');
  const [isHeroBg, setIsHeroBg] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const handleFileChange = (selected: File | null) => {
    setFile(selected);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (selected) {
      setPreviewUrl(URL.createObjectURL(selected));
      if (!title) setTitle(selected.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
    } else {
      setPreviewUrl(null);
    }
  };

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    if (!file) {
      setStatus({ kind: 'err', text: 'Please select a JPG, PNG, or WebP photo first.' });
      return;
    }

    setUploading(true);
    setStatus(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', title);
      fd.append('category', category);
      fd.append('caption', caption);
      fd.append('is_hero_bg', String(isHeroBg));

      const res = await fetch('/api/media/gallery', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ kind: 'err', text: data?.message || 'Upload failed.' });
        return;
      }

      setPhotos((prev) => [
        data.photo,
        ...prev.map((p) => (isHeroBg ? { ...p, is_hero_bg: false } : p)),
      ]);
      setStatus({
        kind: 'ok',
        text: `Photo "${data.photo.title}" uploaded! It is now live on /gallery${isHeroBg ? ' and Homepage Hero' : ''}.`,
      });
      handleFileChange(null);
      setTitle('');
      setCaption('');
      setIsHeroBg(false);
    } catch {
      setStatus({ kind: 'err', text: 'Network error during upload.' });
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    setStatus(null);
    const res = await fetch(`/api/media/gallery/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      setStatus({ kind: 'ok', text: 'Photo deleted.' });
    } else {
      setStatus({ kind: 'err', text: 'Could not delete photo.' });
    }
  }

  async function handleSetHero(photo: GalleryPhotoRecord) {
    setStatus(null);
    const nextState = !photo.is_hero_bg;
    const res = await fetch(`/api/media/gallery/${photo.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_hero_bg: nextState }),
    });
    if (res.ok) {
      const data = await res.json();
      setPhotos(data.photos);
      setStatus({
        kind: 'ok',
        text: nextState
          ? `"${photo.title}" is now set as the Homepage Hero background!`
          : 'Homepage Hero background cleared.',
      });
    }
  }

  return (
    <div className="space-y-8">
      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="rounded-2xl border border-current/15 bg-[var(--surface-card)] p-6 space-y-5"
      >
        <div className="flex items-center gap-2">
          <ImagePlus className="h-5 w-5 text-bw-primary" />
          <h2 className="font-display text-lg font-bold">Upload New Photo</h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <label className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-bw-primary/40 bg-bw-primary/5 p-4 text-center transition hover:border-bw-cyan">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Upload preview"
                className="max-h-44 rounded-xl object-contain"
              />
            ) : (
              <>
                <ImagePlus className="mb-2 h-8 w-8 text-bw-primary" />
                <span className="text-sm font-semibold">Click to Choose Photo</span>
                <span className="mt-1 text-xs opacity-65">JPG, PNG, WebP · Max 10 MB</span>
              </>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
            />
          </label>

          <div className="space-y-4 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium opacity-75">Photo Title *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Vocal Recording Booth"
                  className="w-full rounded-xl border border-current/15 bg-transparent px-4 py-2.5 text-sm focus:border-bw-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium opacity-75">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-current/15 bg-transparent px-4 py-2.5 text-sm focus:border-bw-primary focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="text-black">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium opacity-75">Caption (optional)</label>
              <input
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Short description shown below the photo"
                className="w-full rounded-xl border border-current/15 bg-transparent px-4 py-2.5 text-sm focus:border-bw-primary focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={isHeroBg}
                onChange={(e) => setIsHeroBg(e.target.checked)}
                className="h-4 w-4 accent-bw-primary"
              />
              <span>Use this photo as the subtle <strong>Homepage Hero background</strong></span>
            </label>

            <button
              type="submit"
              disabled={uploading || !file}
              className="rounded-full bg-bw-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-bw-cyan hover:text-bw-midnight disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : 'Upload & Publish Photo'}
            </button>
          </div>
        </div>

        {status && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${
              status.kind === 'ok'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                : 'border-red-500/30 bg-red-500/10 text-red-400'
            }`}
          >
            {status.kind === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{status.text}</span>
          </div>
        )}
      </form>

      {/* Uploaded Photos Grid */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold">
          Uploaded Photos ({photos.length})
        </h2>
        {photos.length === 0 ? (
          <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-8 text-center text-sm opacity-70">
            No photos uploaded yet. Choose a studio, academy, or artist photo above to publish it live!
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="overflow-hidden rounded-2xl border border-current/15 bg-[var(--surface-card)] flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-black/30">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.url}
                    alt={photo.title}
                    className="h-full w-full object-cover"
                  />
                  {photo.is_hero_bg && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-bw-primary px-2.5 py-1 text-[10px] font-bold text-white shadow">
                      <Sparkles className="h-3 w-3" /> Hero Background
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-bw-primary">
                    {photo.category}
                  </p>
                  <p className="mt-1 font-display text-sm font-bold">{photo.title}</p>
                  {photo.caption && <p className="mt-1 text-xs opacity-70">{photo.caption}</p>}
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-current/10 pt-3">
                    <button
                      type="button"
                      onClick={() => handleSetHero(photo)}
                      className="rounded-full border border-current/15 px-3 py-1 text-[11px] font-semibold hover:border-bw-primary hover:text-bw-primary transition"
                    >
                      {photo.is_hero_bg ? 'Unset Hero' : 'Set as Hero'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(photo.id)}
                      aria-label={`Delete ${photo.title}`}
                      className="rounded-full p-1.5 text-red-400 hover:bg-red-500/10 transition"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
