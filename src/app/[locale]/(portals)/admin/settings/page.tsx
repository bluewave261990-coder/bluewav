import { DEFAULT_ADMIN_EMAIL } from '@/lib/auth/admin-config';

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">System Settings</h1>
        <p className="mt-1 text-sm opacity-70">
          Centralized brand, localization, numbering sequence, GST, and integration configuration.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[
          { label: 'Brand Name', value: 'Blue Waves Music Studio' },
          { label: 'Primary Admin Gmail (Google OAuth)', value: DEFAULT_ADMIN_EMAIL },
          { label: 'Primary Color', value: '#0066FF (Electric Blue)' },
          { label: 'Secondary Color', value: '#00D4FF (Cyan Blue)' },
          { label: 'Currency', value: 'INR (₹)' },
          { label: 'Date Format', value: 'DD/MM/YYYY' },
          { label: 'Timezone', value: 'Asia/Kolkata (IST, UTC+05:30)' },
          { label: 'Languages', value: 'English (en-IN) · Hindi (hi-IN)' },
          { label: 'ID Formats', value: 'BW-YYYY-XXXX · APP · BW-REC · BW-INV · BW-CERT · BW-PRJ' },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
            <p className="text-xs opacity-65">{item.label}</p>
            <p className="mt-1 text-sm font-semibold">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
