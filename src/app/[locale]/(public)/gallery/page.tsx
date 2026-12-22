import { PageHeader } from '@/components/ui/PageHeader';
import { PublicGalleryClient } from '@/components/media/PublicGalleryClient';
import { listGalleryPhotosSmart } from '@/lib/media/gallery-store';

export const dynamic = 'force-dynamic';

export default async function GalleryPage() {
  const photos = await listGalleryPhotosSmart();

  return (
    <>
      <PageHeader
        eyebrow="Inside Blue Waves"
        title="Studio & Academy Gallery"
        description="Real studio rooms, recording sessions, academy workshops, and consented community moments uploaded directly by the studio administrator."
      />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <PublicGalleryClient photos={photos} />
      </section>
    </>
  );
}
