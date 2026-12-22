import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';
import { getPublishedVideos } from '@/lib/cms/queries';

export default async function VideosPage() {
  const videos = await getPublishedVideos();
  return (
    <>
      <PageHeader
        eyebrow="Visual Showcase"
        title="Video Portfolio"
        description="Music videos, recording studio sessions, and authorized productions."
      />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {videos.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => (
              <div key={v.id} className="bw-card rounded-2xl p-5">
                <h2 className="font-display text-lg font-bold text-white">{v.title}</h2>
                <p className="mt-1 text-xs text-bw-cyan capitalize">{v.category.replace(/-/g, ' ')}</p>
                {v.description && <p className="mt-2 text-sm text-bw-muted">{v.description}</p>}
              </div>
            ))}
          </div>
        ) : (
          <EmptyCmsState
            title="Video portfolio ready"
            description="Authorized music videos and studio session reels uploaded or embedded via YouTube/Spotify in the Admin CMS will appear here."
          />
        )}
      </section>
    </>
  );
}
