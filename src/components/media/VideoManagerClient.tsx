'use client';

import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  PlayCircle,
  Trash2,
  Video,
} from 'lucide-react';
import {
  extractYouTubeId,
  getVideoCategoryLabel,
  getYouTubeThumbUrl,
  VIDEO_CATEGORIES,
  type PortfolioVideoItem,
} from '@/lib/media/youtube';

export function VideoManagerClient({
  initialVideos,
}: {
  initialVideos: PortfolioVideoItem[];
}) {
  const [videos, setVideos] = useState<PortfolioVideoItem[]>(initialVideos);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('original-songs');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const previewId = useMemo(() => extractYouTubeId(youtubeUrl), [youtubeUrl]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch('/api/media/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          youtube_url: youtubeUrl,
          title,
          category,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ kind: 'err', text: data?.message || 'Could not add video.' });
        return;
      }

      setVideos((prev) => [data.video, ...prev]);
      setStatus({
        kind: 'ok',
        text: `"${data.video.title}" added! It is now playable live on Homepage, /videos & /portfolio.`,
      });
      setYoutubeUrl('');
      setTitle('');
      setDescription('');
    } catch {
      setStatus({ kind: 'err', text: 'Network error while saving video.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setStatus(null);
    const res = await fetch(`/api/media/videos/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setVideos((prev) => prev.filter((v) => v.id !== id));
      setStatus({ kind: 'ok', text: 'Video removed.' });
    } else {
      setStatus({ kind: 'err', text: 'Could not delete video.' });
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-current/15 bg-[var(--surface-card)] p-5 space-y-5 sm:p-6"
      >
        <div className="flex items-center gap-2">
          <Video className="h-5 w-5 text-red-500" />
          <h2 className="font-display text-lg font-bold">Add YouTube Video / Song Link</h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="flex aspect-video flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-bw-primary/40 bg-bw-primary/5 text-center">
            {previewId ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={getYouTubeThumbUrl(previewId)}
                alt="YouTube preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="p-4">
                <PlayCircle className="mx-auto mb-2 h-8 w-8 text-bw-primary" />
                <p className="text-xs font-semibold">Paste YouTube URL</p>
                <p className="mt-1 text-[11px] opacity-65">Preview appears automatically</p>
              </div>
            )}
          </div>

          <div className="space-y-4 lg:col-span-2">
            <div>
              <label className="mb-1 block text-xs font-medium opacity-75">
                YouTube Video / Song Link *
              </label>
              <input
                required
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                className="w-full rounded-xl border border-current/15 bg-transparent px-4 py-2.5 text-sm focus:border-bw-primary focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium opacity-75">
                  Song / Video Title *
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Original Track — Blue Waves"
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
                  {VIDEO_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value} className="text-black">
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium opacity-75">
                Artist / Credits / Short Note (optional)
              </label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g., Sung by ... · Produced & Mixed at Blue Waves"
                className="w-full rounded-xl border border-current/15 bg-transparent px-4 py-2.5 text-sm focus:border-bw-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving || !previewId}
              className="rounded-full bg-bw-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-bw-cyan hover:text-bw-midnight disabled:opacity-50"
            >
              {saving ? 'Publishing...' : 'Add & Publish Video'}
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

      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold">
          Published YouTube Videos ({videos.length})
        </h2>
        {videos.length === 0 ? (
          <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-8 text-center text-sm opacity-70">
            No YouTube videos added yet. Paste any link from your YouTube channel above to make it playable on your website!
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => {
              const id = extractYouTubeId(v.youtube_url);
              return (
                <div
                  key={v.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-current/15 bg-[var(--surface-card)]"
                >
                  <div className="relative aspect-video bg-black/40">
                    {id && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={v.thumbnail_url || getYouTubeThumbUrl(id)}
                        alt={v.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-bw-primary">
                      {getVideoCategoryLabel(v.category)}
                    </p>
                    <p className="mt-1 font-display text-sm font-bold">{v.title}</p>
                    {v.description && (
                      <p className="mt-1 text-xs opacity-70">{v.description}</p>
                    )}
                    <div className="mt-4 flex items-center justify-between border-t border-current/10 pt-3">
                      <a
                        href={v.youtube_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-bw-primary hover:underline"
                      >
                        Watch on YouTube <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDelete(v.id)}
                        aria-label={`Delete ${v.title}`}
                        className="rounded-full p-1.5 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
