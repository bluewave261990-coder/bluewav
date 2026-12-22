import { Link } from '@/i18n/routing';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/utils';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

const QUICK_ACTIONS = [
  { label: 'Manage Users & Sub-Admins', href: '/admin/users' },
  { label: 'Upload Photos & Banner', href: '/admin/media/gallery' },
  { label: 'YouTube Videos', href: '/admin/media/videos' },
  { label: 'New Admission', href: '/admission' },
  { label: 'View Enquiries', href: '/admin/cms/enquiries' },
  { label: 'Website CMS', href: '/admin/cms' },
  { label: 'Courses Catalog', href: '/courses' },
  { label: 'Book Studio', href: '/book-studio' },
  { label: 'System Settings', href: '/admin/settings' },
];

export default async function AdminDashboardPage() {
  const configured = isSupabaseConfigured();
  let serviceCount: number | null = null;
  let courseCount: number | null = null;
  let enquiryCount: number | null = null;
  let trackCount: number | null = null;

  if (configured) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const [svc, crs, enq, trk] = await Promise.all([
          supabase.from('website_services').select('id', { count: 'exact', head: true }),
          supabase.from('courses').select('id', { count: 'exact', head: true }),
          supabase.from('contact_enquiries').select('id', { count: 'exact', head: true }),
          supabase.from('portfolio_tracks').select('id', { count: 'exact', head: true }),
        ]);
        serviceCount = svc.count ?? 0;
        courseCount = crs.count ?? 0;
        enquiryCount = enq.count ?? 0;
        trackCount = trk.count ?? 0;
      }
    } catch {
      // Leave null if migrations not yet pushed
    }
  }

  const kpis = [
    { label: 'Configured Services', value: serviceCount },
    { label: 'Academy Courses', value: courseCount },
    { label: 'Website Enquiries', value: enquiryCount },
    { label: 'Portfolio Tracks', value: trackCount },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">Super Admin Dashboard</h1>
        <p className="mt-1 text-sm opacity-70">
          Phase 1 live database metrics. No hardcoded mock statistics are shown.
        </p>
      </div>

      {/* Backend connection status */}
      <div
        className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
          configured
            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
            : 'border-amber-500/30 bg-amber-500/10 text-amber-500'
        }`}
      >
        {configured ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
        ) : (
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
        )}
        <div>
          <p className="font-semibold">
            {configured
              ? 'Supabase environment configured'
              : 'Supabase environment variables not configured yet'}
          </p>
          <p className="mt-0.5 text-xs opacity-90">
            {configured
              ? 'Live counts below reflect your connected PostgreSQL database.'
              : 'Copy .env.example to .env.local, add your dedicated Blue Waves Supabase URL & keys, and run the SQL migrations in supabase/migrations/.'}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        {QUICK_ACTIONS.map((qa) => (
          <Link
            key={qa.href}
            href={qa.href}
            className="rounded-full bg-bw-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-bw-cyan hover:text-bw-midnight"
          >
            + {qa.label}
          </Link>
        ))}
      </div>

      {/* Live Phase 1 KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5"
          >
            <p className="text-xs opacity-65">{kpi.label}</p>
            <p className="mt-2 text-3xl font-extrabold tabular-nums text-bw-primary">
              {kpi.value === null ? '—' : kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Upcoming Modules Summary */}
      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-6">
        <h2 className="font-display text-lg font-bold">Phase Implementation Status</h2>
        <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['Phase 1: Foundation, Public Site & CMS', 'Active Build'],
            ['Phase 2: CRM Pipeline & Online Admission A–G', 'Scheduled'],
            ['Phase 3: Students, Courses, Batches & Attendance', 'Scheduled'],
            ['Phase 4: Fees, Installments & Razorpay', 'Scheduled'],
            ['Phase 5: LMS, Exams, IDs & QR Certificates', 'Scheduled'],
            ['Phase 6: Studio Rooms, Bookings & Projects', 'Scheduled'],
            ['Phase 7: Inventory, Payroll & Double-Entry ERP', 'Scheduled'],
            ['Phase 8: WhatsApp Cloud API & Automations', 'Scheduled'],
            ['Phase 9–10: Security QA & Production Launch', 'Scheduled'],
          ].map(([name, status]) => (
            <div key={name} className="flex items-center justify-between gap-2 rounded-xl border border-current/10 p-3">
              <span>{name}</span>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  status === 'Active Build'
                    ? 'bg-bw-primary/15 text-bw-primary'
                    : 'bg-current/10 opacity-70'
                }`}
              >
                {status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
