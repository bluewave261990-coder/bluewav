import { Link } from '@/i18n/routing';
import { ADMIN_SIDEBAR_GROUPS } from '@/lib/cms/catalog';
import { CalendarClock } from 'lucide-react';

export default async function AdminModulePlaceholderPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const fullPath = `/admin/${slug.join('/')}`;
  const allItems = ADMIN_SIDEBAR_GROUPS.flatMap((g) => g.items);
  const matched = allItems.find((i) => i.href === fullPath);

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-current/10 bg-[var(--surface-card)] p-8">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-bw-primary/15 text-bw-primary">
        <CalendarClock className="h-5 w-5" />
      </div>
      <h1 className="font-display text-2xl font-bold">{matched?.label || slug.join(' / ')}</h1>
      <p className="mt-2 text-sm opacity-75">
        Route registered in the unified 47-module Admin navigation ({fullPath}). Full database
        migrations, RLS policies, CRUD forms, filters, exports, and audit trails for this module
        deliver in its approved phase (see <code className="font-mono text-xs">docs/09-DEVELOPMENT-ROADMAP.md</code>).
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/admin"
          className="rounded-full bg-bw-primary px-5 py-2 text-xs font-semibold text-white"
        >
          ← Back to Dashboard
        </Link>
        <Link
          href="/admin/cms"
          className="rounded-full border border-current/15 px-5 py-2 text-xs font-semibold"
        >
          Open Website CMS
        </Link>
      </div>
    </div>
  );
}
