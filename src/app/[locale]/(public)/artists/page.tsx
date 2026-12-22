import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';
import { getPublishedArtists } from '@/lib/cms/queries';

export default async function ArtistsPage() {
  const artists = await getPublishedArtists();
  return (
    <>
      <PageHeader
        eyebrow="Talent & Collaborators"
        title="Our Artists"
        description="Singers, composers, instrumentalists, and recording artists featured with explicit publication consent."
      />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {artists.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {artists.map((a) => (
              <div key={a.id} className="bw-card rounded-2xl p-6">
                <h2 className="font-display text-xl font-bold text-white">{a.name}</h2>
                {a.role_label && <p className="mt-1 text-xs font-semibold text-bw-cyan">{a.role_label}</p>}
                {a.bio_en && <p className="mt-3 text-sm text-bw-muted">{a.bio_en}</p>}
              </div>
            ))}
          </div>
        ) : (
          <EmptyCmsState
            title="Artist profiles coming from CMS"
            description="Only authorized artist profiles published through the Admin CMS with publication consent appear here."
          />
        )}
      </section>
    </>
  );
}
