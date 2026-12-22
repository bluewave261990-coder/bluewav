import { Link } from '@/i18n/routing';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getPublicCourses, getPublicServices } from '@/lib/cms/queries';

export default async function AdminCmsPage() {
  const supabase = await createSupabaseServerClient();
  const [services, courses] = await Promise.all([getPublicServices(), getPublicCourses()]);

  let dbPages: Array<{ id: string; slug: string; title_en: string; status: string }> = [];
  if (supabase) {
    const { data } = await supabase
      .from('website_pages')
      .select('id,slug,title_en,status')
      .order('slug', { ascending: true });
    dbPages = data ?? [];
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Website CMS (Module 01)</h1>
          <p className="mt-1 text-sm opacity-70">
            Centralized control for draft, preview, publish, unpublish, and archive workflows across
            all 29 public website routes.
          </p>
        </div>
        <Link href="/admin/media/gallery" className="rounded-full bg-bw-primary px-5 py-2 text-xs font-semibold text-white">
          + Upload Studio Photos
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
          <p className="text-xs opacity-65">Active Services (Prod + Studio)</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-bw-primary">{services.length}</p>
        </div>
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
          <p className="text-xs opacity-65">Configurable Academy Courses</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-bw-primary">{courses.length}</p>
        </div>
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
          <p className="text-xs opacity-65">CMS Page Records in DB</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-bw-primary">{dbPages.length}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-6">
        <h2 className="font-display text-lg font-bold">Managed Website Pages</h2>
        {dbPages.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-current/10 text-xs uppercase opacity-65">
                <tr>
                  <th className="py-2 pr-4">Title</th>
                  <th className="py-2 pr-4">Slug</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-current/10">
                {dbPages.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 font-medium">{p.title_en}</td>
                    <td className="py-2.5 pr-4 font-mono text-xs opacity-75">/{p.slug}</td>
                    <td className="py-2.5">
                      <span className="rounded-full bg-bw-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-bw-primary capitalize">
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm opacity-70">
            No custom CMS page rows found yet. Connect Supabase and create draft pages (Privacy
            Policy, Terms, Refund Policy, About Us, Founders) to manage live copy here.
          </p>
        )}
      </div>
    </div>
  );
}
