# 08 — System Architecture & Technology Stack

---

## 1. High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Client Layer (Responsive Web + PWA)"]
        PUB["Public Website (SSR/ISR, EN/HI)"]
        PORT["Role Portals (Admin/Faculty/Student/Parent/Client)"]
        SW["PWA Service Worker (Offline Attendance & Enquiry Drafts)"]
    end

    subgraph Edge["Application / Compute Layer (Next.js App Router)"]
        APP["Next.js Server Components & Server Actions"]
        API["REST API Route Handlers (Webhooks, PDF, Signed URLs, Exports)"]
        MW["Auth & Role Middleware + Security Headers + Rate Limiter"]
    end

    subgraph Data["Centralized Data & Auth Layer (Supabase)"]
        AUTH["Supabase Auth (JWT + Admin TOTP MFA)"]
        PG["PostgreSQL 15+ (RLS, GiST Constraints, Triggers, RPCs)"]
        CRON["pg_cron (Expired Holds, Reminders, Daily Aggregates)"]
    end

    subgraph Media["Object Storage (Cloudflare R2 — $0 Egress)"]
        R2PUB["Public Bucket (CMS Images, Portfolio Audio/Artwork)"]
        R2PRIV["Private Buckets (Docs, LMS Media, Submissions, Masters, PDFs)"]
    end

    subgraph External["External Integrations (Server-Side Only)"]
        RZP["Razorpay (Orders + HMAC Webhooks)"]
        WA["WhatsApp Business Cloud API (Meta Templates)"]
        EMAIL["Resend (Transactional Email)"]
        EMB["YouTube-nocookie / Spotify Embeds"]
    end

    Clients --> MW
    MW --> APP
    MW --> API
    APP --> AUTH
    APP --> PG
    API --> PG
    API --> R2PUB
    API --> R2PRIV
    API --> RZP
    RZP -->|Webhook HMAC| API
    API --> WA
    API --> EMAIL
    CRON --> PG
    PUB -.-> EMB
    SW -.->|Client Mutation UUID| API
```

---

## 2. Technology Stack & Compatibility Validation

| Layer | Selection | Notes & Compatibility Check |
|---|---|---|
| **Framework** | **Next.js (current stable LTS, App Router)** + **React 19** + **TypeScript (strict)** | Full SSR/ISR for SEO public pages + Server Actions for typed internal mutations |
| **Styling & UI** | **Tailwind CSS v4** + **shadcn/ui (Radix primitives)** + **Lucide Icons** | Accessible, keyboard-navigable, light/dark CSS variables |
| **Motion** | **Framer Motion** | Scoped client components only; honors `prefers-reduced-motion` |
| **Forms & Validation** | **React Hook Form** + **Zod** | Single Zod schema reused on client + server |
| **Tables & Charts** | **TanStack Table** + **Recharts** | Server-side pagination/sorting for large datasets |
| **Audio Waveform** | **WaveSurfer.js** (peaks JSON precomputed on upload where possible) | Smooth dark electric-blue waveform player; zero autoplay |
| **i18n** | **next-intl** | App Router native `en-IN` & `hi-IN` routing + message catalogs |
| **Database & Auth** | **Supabase (PostgreSQL 15+, Auth, RLS, pg_cron)** | Single centralized database; Supavisor connection pooling for serverless |
| **Storage** | **Cloudflare R2** (via S3 SDK presigned URLs) | 10 GB free/mo, **$0 egress** — prevents runaway audio/video streaming bills |
| **PDF & QR** | **Server PDF generator** (`@react-pdf/renderer` + `qrcode`; fallback Chromium for complex Hindi Devanagari shaping) | Tested during Phase 4 for exact INR (`₹`) + Devanagari glyph support |
| **Excel/CSV Export** | **exceljs** / RFC-4180 CSV serializer | Server-streamed with formula-injection neutralization |
| **Hosting Decision** | **Option A (Recommended Budget):** Cloudflare Workers via `@opennextjs/cloudflare` <br>**Option B (Zero-Friction DX):** Vercel Pro ($20/seat/mo) | ⚠️ **Validation Warning:** Vercel Hobby ($0) forbids commercial use. Cloudflare Free ($0) allows commercial use (100k req/day) though 10ms CPU limit is tight for heavy SSR; **Cloudflare Paid ($5/mo)** removes the bottleneck cleanly. Note: OpenNext has minor runtime checks for Node-only libraries (e.g., Chromium PDF), so heavy PDF generation should use pure-JS (`@react-pdf/renderer`) or a lightweight serverless function if on Cloudflare. |
| **Payments** | **Razorpay** | Official India gateway; Test mode in dev, Live after KYC |
| **Notifications** | **WhatsApp Business Cloud API** + **Resend** | Official APIs only; template-driven, consent-checked |
| **PWA** | **Serwist** (modern Next.js App Router SW) + **IndexedDB (`idb`)** | Controlled offline draft queue only (attendance & enquiries) |
| **Version Control & CI** | **GitHub** + **GitHub Actions** | Typecheck, lint, unit tests, migration lint, build verification |

---

## 3. Storage Bucket Architecture (10 Logical Buckets / Prefixes)

| # | Bucket / Prefix | Visibility | Max File Size (Default, Configurable) | Allowed MIME Types | Access Policy |
|---:|---|---|---|---|---|
| 1 | `public-cms` | Public CDN | 10 MB | WebP, PNG, JPG, MP4/WebM (compressed hero) | Admin CMS write, public read |
| 2 | `public-portfolio` | Public CDN | 100 MB | MP3, M4A, WAV-preview, WebP, JPG | Admin/Studio Manager write, public read |
| 3 | `student-photos` | **Private** | 5 MB | JPG, PNG, WebP | Signed URL (Admin, Faculty Asgn, Own, Parent Link) |
| 4 | `admission-docs` | **Private** | 10 MB | PDF, JPG, PNG | Signed URL (Admin, Receptionist review, Own) |
| 5 | `lms-content` | **Private** | 500 MB (video) / 100 MB (audio/pdf) | MP4, MP3, PDF, PNG, ZIP (curated) | Signed URL after active enrollment check |
| 6 | `student-submissions` | **Private** | 250 MB | MP3, M4A, MP4, PDF, DOCX, JPG | Signed URL (Own, Parent Link, Asgn Faculty, Admin) |
| 7 | `client-projects` | **Private** | 2 GB (multipart) | WAV, FLAC, MP3, MP4, ZIP, PDF | Signed URL (Team Asgn, Admin, Client **after payment gate**) |
| 8 | `financial-docs` | **Private** | 10 MB | PDF | Signed URL (Accountant, Super Admin, Own receipt/invoice) |
| 9 | `certificates` | **Private** | 5 MB | PDF | Signed URL (Own, Parent Link, Admin); QR page hits DB metadata only |
| 10 | `employee-docs` | **Private** | 10 MB | PDF, JPG, PNG | Signed URL (Super Admin, HR/Admin, Own payslip) |

> **SVG Upload Rule:** Untrusted user uploads reject `.svg` to prevent stored XSS. Only Super Admin CMS uploads may use sanitized vector assets.

---

## 4. Proposed Monorepo / Next.js Folder Structure

```text
blue-waves/
├── docs/                           # Phase 0 planning suite (this directory)
├── supabase/
│   ├── migrations/                 # Sequential versioned SQL migrations + RLS
│   ├── tests/                      # pgTAP RLS & invariant tests
│   └── seed.sql                    # Optional demo data (is_demo_data = true)
├── messages/
│   ├── en.json                     # English UI strings
│   └── hi.json                     # Hindi UI strings
├── public/
│   ├── icons/                      # PWA icons
│   └── manifest.json
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── (public)/           # All 29 SSR/ISR public pages
│   │   │   ├── (auth)/login/       # Unified login, reset, MFA challenge
│   │   │   ├── (portals)/
│   │   │   │   ├── admin/          # 47-item unified admin panel
│   │   │   │   ├── student/
│   │   │   │   ├── faculty/
│   │   │   │   ├── parent/
│   │   │   │   └── client/
│   │   │   └── verify/[type]/[code]/
│   │   └── api/
│   │       ├── webhooks/razorpay/
│   │       ├── webhooks/whatsapp/
│   │       ├── files/sign/         # Authorized presigned R2 URLs
│   │       ├── pdf/[type]/[id]/    # Branded PDF stream/archive
│   │       └── exports/[report]/   # Audited CSV/Excel exports
│   ├── components/
│   │   ├── ui/                     # Reusable design system primitives
│   │   ├── layout/                 # Header, footer, sidebars, theme switcher
│   │   ├── media/                  # Waveform audio player, video embeds
│   │   └── forms/                  # Multi-step admission, data tables, CRUD modals
│   ├── lib/
│   │   ├── supabase/               # browser.ts, server.ts, admin.ts (server-only!)
│   │   ├── r2/                     # S3 client & presigner
│   │   ├── razorpay/               # Order create, HMAC verify
│   │   ├── notifications/          # WhatsApp, Resend, template renderer
│   │   ├── accounting/             # Journal builders & GST helpers
│   │   ├── format.ts               # INR, DD/MM/YYYY, Asia/Kolkata helpers
│   │   └── validation/             # Shared Zod schemas per domain
│   └── middleware.ts               # Locale, session refresh, portal guard, security headers
├── tests/
│   ├── unit/                       # Vitest (fee math, GST, payroll, journal rules)
│   └── e2e/                        # Playwright (35 acceptance flows)
└── .env.example                    # Documented keys only — NEVER real secrets
```

---

## 5. Server / Client Security Boundary Rules

- `src/lib/supabase/admin.ts` imports `server-only` so Next.js fails the build if accidentally imported by any Client Component.
- All payment secrets (`RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`), `SUPABASE_SERVICE_ROLE_KEY`, `R2_SECRET_ACCESS_KEY`, `WHATSAPP_ACCESS_TOKEN`, and `RESEND_API_KEY` live exclusively in server environment variables.
- All mutations follow: **Auth check → MFA check (if privileged role) → Permission check → Branch check → Zod parse → Atomic Postgres RPC / transaction → Audit log → Cache revalidation**.
