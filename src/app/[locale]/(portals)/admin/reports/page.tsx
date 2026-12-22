export default function AdminReportsPage() {
  const reports = [
    { key: 'students', title: 'Student Master Report', desc: 'All students, IDs, contacts, statuses & admission dates.' },
    { key: 'payments', title: 'Collections & Payments Report', desc: 'Finalized fee receipts, modes, references & status.' },
    { key: 'expenses', title: 'Division Expenses Report', desc: 'Academy, Studio & Production expense breakdown.' },
    { key: 'equipment', title: 'Equipment & Valuation Report', desc: 'Studio & academy inventory with cost and condition.' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Reports &amp; Analytics (Module 25)</h1>
        <p className="mt-1 text-sm opacity-70">Authorized, audited exports with CSV formula-injection protection. Every download is recorded in <code className="font-mono text-xs">audit_logs</code>.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {reports.map((r) => (
          <div key={r.key} className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-6 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-lg font-bold">{r.title}</h2>
              <p className="mt-1 text-xs opacity-70">{r.desc}</p>
            </div>
            <div className="mt-5">
              <a href={`/api/reports/export/${r.key}`} className="inline-block rounded-full bg-bw-primary px-5 py-2 text-xs font-semibold text-white">
                Download CSV Export →
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
