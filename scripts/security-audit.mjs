import fs from 'fs';
import path from 'path';

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory() && e.name !== 'node_modules' && e.name !== '.next') walk(p, out);
    else if (e.isFile()) out.push(p);
  }
  return out;
}

// 1. Audit SQL migrations: 100% of public tables must have RLS enabled
const sqlFiles = walk('supabase/migrations').filter((f) => f.endsWith('.sql')).sort();
const createdTables = new Set();
const rlsTables = new Set();
const sqlBadPatterns = [];

for (const f of sqlFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  for (const m of txt.matchAll(/CREATE TABLE IF NOT EXISTS public\.(\w+)/g)) createdTables.add(m[1]);
  for (const m of txt.matchAll(/ALTER TABLE public\.(\w+) ENABLE ROW LEVEL SECURITY/g)) rlsTables.add(m[1]);
  if (/auth\.role\(\)/.test(txt)) sqlBadPatterns.push(`${f}: deprecated auth.role()`);
  if (/CREATE (OR REPLACE )?FUNCTION public\./i.test(txt) && /SECURITY DEFINER/i.test(txt)) {
    sqlBadPatterns.push(`${f}: SECURITY DEFINER function in public schema`);
  }
}
const missingRls = [...createdTables].filter((t) => !rlsTables.has(t));

// 2. Audit src/ for client secret exposure & hardcoded secrets
const srcFiles = walk('src').filter((f) => /\.(ts|tsx)$/.test(f));
const clientLeaks = [];
const secretLeaks = [];
const secretRe =
  /(sk_live_|sk_test_[A-Za-z0-9]{10,}|rzp_live_[A-Za-z0-9]{8,}|re_[A-Za-z0-9_]{20,}|eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.)/;

for (const f of srcFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  const isClient = /^['"]use client['"];?/m.test(txt.slice(0, 120));
  if (isClient) {
    if (txt.includes('supabase/admin')) clientLeaks.push(`${f}: imports supabase/admin`);
    if (/SUPABASE_SERVICE_ROLE_KEY|RAZORPAY_KEY_SECRET|RAZORPAY_WEBHOOK_SECRET|WHATSAPP_ACCESS_TOKEN|RESEND_API_KEY/.test(txt)) {
      clientLeaks.push(`${f}: references server-only secret env var`);
    }
  }
  if (secretRe.test(txt)) secretLeaks.push(f);
}

// 3. Check server-only guard on admin client
const adminClientText = fs.readFileSync('src/lib/supabase/admin.ts', 'utf8');
const hasServerOnlyGuard = adminClientText.includes("import 'server-only'");

// 4. Count public pages & API route handlers
const allAppFiles = walk('src/app');
const pageCount = allAppFiles.filter((f) => f.endsWith('page.tsx')).length;
const apiCount = allAppFiles.filter((f) => f.endsWith('route.ts')).length;

// 5. Check razorpay client also has server-only guard
const razorpayText = fs.readFileSync('src/lib/razorpay/client.ts', 'utf8');
const razorpaySafe = !razorpayText.includes('NEXT_PUBLIC_RAZORPAY_KEY_SECRET');

const report = {
  migrations: sqlFiles.length,
  createdTables: createdTables.size,
  rlsTables: rlsTables.size,
  missingRls,
  sqlBadPatterns,
  clientLeaks,
  secretLeaks,
  hasServerOnlyGuard,
  razorpaySafe,
  srcFilesAudited: srcFiles.length,
  pageCount,
  apiCount,
};

console.log(JSON.stringify(report, null, 2));

const failed =
  missingRls.length > 0 ||
  sqlBadPatterns.length > 0 ||
  clientLeaks.length > 0 ||
  secretLeaks.length > 0 ||
  !hasServerOnlyGuard ||
  !razorpaySafe;

if (failed) {
  console.error('SECURITY AUDIT FAILED');
  process.exit(1);
}
console.log('SECURITY AUDIT PASSED');
