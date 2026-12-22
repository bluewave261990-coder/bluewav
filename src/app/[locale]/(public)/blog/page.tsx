import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';
import { getPublishedBlogPosts } from '@/lib/cms/queries';
import { formatDateIN } from '@/lib/format';
import { Link } from '@/i18n/routing';

export default async function BlogPage() {
  const posts = await getPublishedBlogPosts();
  return (
    <>
      <PageHeader
        eyebrow="Insights & Guides"
        title="Blog"
        description="Articles on music learning, recording techniques, home studio tips, and studio updates."
      />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {posts.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="bw-card rounded-2xl p-6 transition">
                <p className="text-xs text-bw-cyan">{formatDateIN(post.published_at)}</p>
                <h2 className="mt-2 font-display text-lg font-bold text-white">{post.title_en}</h2>
                {post.excerpt_en && <p className="mt-2 text-sm text-bw-muted">{post.excerpt_en}</p>}
              </Link>
            ))}
          </div>
        ) : (
          <EmptyCmsState
            title="Blog articles coming soon"
            description="Articles drafted, previewed, and published through the Admin Blog CMS will appear here automatically."
          />
        )}
      </section>
    </>
  );
}
