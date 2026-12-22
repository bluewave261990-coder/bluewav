import { BlueWavesLogo } from '@/components/brand/BlueWavesLogo';
import { Link } from '@/i18n/routing';

export const metadata = {
  title: 'Client Portal',
  robots: { index: false, follow: false },
};

const CLIENT_MENU = [
  'My Profile', 'My Studio Bookings', 'My Quotations',
  'Project Status & Milestones', 'Invoices & Payments',
  'Authorized Delivery Files',
];

export default function ClientPortalPage() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <BlueWavesLogo />
        <Link href="/" className="text-xs text-bw-cyan hover:underline">← Website</Link>
      </div>
      <h1 className="font-display text-3xl font-extrabold text-white">Client Portal</h1>
      <p className="mt-2 text-sm text-bw-muted">
        View your own studio bookings, quotations, production milestones, invoices, and
        payment-gated master deliveries. Full workflow delivers in Phase 6.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {CLIENT_MENU.map((item) => (
          <div key={item} className="bw-card rounded-xl p-4 text-xs font-medium text-white">
            {item}
          </div>
        ))}
      </div>
    </main>
  );
}
