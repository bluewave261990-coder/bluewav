import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyCmsState } from '@/components/ui/EmptyCmsState';
import { getPublishedTestimonials } from '@/lib/cms/queries';

export default async function TestimonialsPage() {
  const testimonials = await getPublishedTestimonials();
  return (
    <>
      <PageHeader
        eyebrow="Verified Feedback"
        title="Testimonials"
        description="Authentic reviews from real students, parents, and studio clients published with explicit consent."
      />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {testimonials.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote key={t.id} className="bw-card rounded-2xl p-6">
                <p className="text-sm leading-relaxed text-white/90">&ldquo;{t.quote_en}&rdquo;</p>
                <footer className="mt-4 text-xs text-bw-cyan">
                  {t.author_name} {t.author_role ? `· ${t.author_role}` : ''}
                </footer>
              </blockquote>
            ))}
          </div>
        ) : (
          <EmptyCmsState
            title="Verified testimonials only"
            description="No fabricated reviews are shown. Real verified student, parent, and client testimonials will appear once approved in the Admin CMS."
          />
        )}
      </section>
    </>
  );
}
