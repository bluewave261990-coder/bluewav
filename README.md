# Blue Waves Music Studio

> **Where Music Comes to Life.** | *Create. Record. Learn. Inspire.*

A unified, bilingual (`EN` / `हिंदी`), India-ready (`INR ₹`, `DD/MM/YYYY`, `Asia/Kolkata`) digital platform combining **Music Production**, **Recording Studio**, **Music Academy**, **CRM**, **Online Admission**, **MIS**, **LMS**, **Studio Booking**, **Production Project Management**, **Inventory**, **Payroll**, **Double-Entry Accounting**, **CMS**, and **Notifications** on a single centralized **Next.js + Supabase PostgreSQL** architecture.

---

## Quick Start (Local Development)

**Prerequisites:** Node.js `>= 22.12 LTS` (or `22.11.0` with `NODE_OPTIONS="--experimental-require-module"`), npm, and a dedicated Supabase project.

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (NEVER commit .env.local)
cp .env.example .env.local

# 3. Apply SQL migrations (0001 through 0009) & seed.sql to your dedicated Supabase DB
#    See docs/DEPLOYMENT-AND-OPERATIONS-GUIDE.md

# 4. Run development server
npm run dev
```

---

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle (`next build`) |
| `npm run start` | Serve production build |
| `npm run typecheck` | Strict TypeScript verification (`tsc --noEmit`) |
| `npm test` | Run Vitest unit test suite (35 tests) |
| `npm run audit:security` | Static RLS, secret-leak & `server-only` boundary audit |
| `npx playwright test` | Run E2E desktop + mobile smoke tests |

---

## Documentation Map

- **Phase 0 Planning Suite:** [docs/00-README.md](./docs/00-README.md) (PRD, SRS, Sitemap, 26 Modules, RBAC, DB/ERD, UI/UX, Architecture, Roadmap, Security/DPDP, Acceptance Checklist, Cost Estimate, Owner Inputs)
- **API Reference:** [docs/API-REFERENCE.md](./docs/API-REFERENCE.md)
- **User Manuals (Admin, Faculty, Student, Parent, Client):** [docs/USER-MANUALS.md](./docs/USER-MANUALS.md)
- **Deployment & Operations Guide:** [docs/DEPLOYMENT-AND-OPERATIONS-GUIDE.md](./docs/DEPLOYMENT-AND-OPERATIONS-GUIDE.md)
- **Maintenance & Backup Recovery Runbook:** [docs/MAINTENANCE-AND-BACKUP-RUNBOOK.md](./docs/MAINTENANCE-AND-BACKUP-RUNBOOK.md)
- **Phase 9 QA & Security Report:** [docs/PHASE-9-QA-AND-SECURITY-REPORT.md](./docs/PHASE-9-QA-AND-SECURITY-REPORT.md)

---

## Repository Layout

- `src/app/[locale]/(public)/` — All 29 SSR/ISR public website pages
- `src/app/[locale]/(portals)/` — Unified Admin (47 modules), Student, Faculty (`/faculty-portal`), Parent & Client portals
- `src/app/[locale]/verify/[type]/[code]/` — Minimal safe public QR verification
- `src/app/api/` — 37 server-side API route handlers & webhooks
- `src/lib/` — Supabase clients, Razorpay HMAC, fee ledger, double-entry accounting, payroll, CSV safety, notifications, Zod schemas
- `supabase/migrations/` — 9 sequential PostgreSQL migrations (130 RLS-protected tables)
- `supabase/seed.sql` — 3 divisions, 10 roles, permissions, 21 production services, 11 recording services, 25 courses (zero fabricated reviews/stats)
- `supabase/tests/rls_and_invariants.sql` — pgTAP database security & invariant assertions
- `tests/unit/` & `tests/e2e/` — Vitest unit tests & Playwright E2E tests
- `scripts/security-audit.mjs` — Automated static security & RLS verifier
