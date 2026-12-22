import { Link } from '@/i18n/routing';
import { listGalleryPhotosSmart } from '@/lib/media/gallery-store';
import { GalleryManagerClient } from '@/components/media/GalleryManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminGalleryPage() {
  const photos = await listGalleryPhotosSmart();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Photo Gallery &amp; Hero Media</h1>
          <p className="mt-1 text-sm opacity-70">
            Upload real studio, recording, academy, event, or faculty photos (JPG, PNG, WebP up to 10 MB). Photos appear immediately on the live website.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/media/videos" className="rounded-full border border-current/15 px-4 py-2 text-xs font-semibold">
            YouTube Videos
          </Link>
          <Link href="/gallery" className="rounded-full border border-current/15 px-4 py-2 text-xs font-semibold">
            View Live Gallery →
          </Link>
          <Link href="/" className="rounded-full bg-bw-primary px-4 py-2 text-xs font-semibold text-white">
            View Homepage
          </Link>
        </div>
      </div>

      <GalleryManagerClient initialPhotos={photos} />
    </div>
  );
}
