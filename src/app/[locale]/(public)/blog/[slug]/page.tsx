import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui/PageHeader';
import { getPublishedBlogPosts } from '@/lib/cms/queries';
import { formatDateIN } from '@/lib/format';
import { Link } from '@/i18n/routing';

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = await getPublishedBlogPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <>
      <PageHeader
        eyebrow={post.category || 'Blog'}
        title={post.title_en}
        description={
          post.published_at
            ? `Published ${formatDateIN(post.published_at)}${post.author_name ? ` · ${post.author_name}` : ''}`
            : undefined
        }
      />
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-16 text-sm leading-relaxed text-bw-muted sm:px-6">
        <p className="whitespace-pre-line">{post.body_en || post.excerpt_en}</p>
        <Link href="/blog" className="inline-block text-bw-cyan font-semibold hover:underline">
          ← Back to Blog
        </Link>
      </article>
    </>
  );
}
