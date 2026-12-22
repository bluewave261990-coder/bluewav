# Blue Waves Music Studio — Phase 0 Planning Suite

> **Brand Name:** BLUE WAVES MUSIC STUDIO  
> **Primary Tagline:** Where Music Comes to Life.  
> **Secondary Tagline:** Create. Record. Learn. Inspire.  
> **Status:** 🟡 **Awaiting Owner Approval — No Production Code Written Yet**  
> **Document Date:** 21 December 2026 (IST)  
> **Timezone / Locale / Currency:** `Asia/Kolkata` | `en-IN` & `hi-IN` | `INR (₹)` | `DD/MM/YYYY`

---

## Executive Summary

This planning suite specifies a single, unified, multi-division digital platform for **Blue Waves Music Studio** combining its three business divisions — **Music Production**, **Recording Studio**, and **Music Academy** — into one centralized Next.js + Supabase PostgreSQL system with unified authentication, Row Level Security (RLS), double-entry accounting, CRM, MIS, LMS, ERP, studio booking, project management, and CMS.

Every one of the **26 core modules**, **10 user roles**, **29 public pages**, **47 admin sidebar sections**, **100+ normalized database tables**, **17 printable/PDF document types**, and **35 mandatory acceptance criteria** from the Master Development Prompt is preserved without removal or simplification.

---

## Document Index (All 13 Required Deliverables)

| # | Deliverable | Document | Summary |
|---:|---|---|---|
| 1 | Product Requirements Document | [01-PRD.md](./01-PRD.md) | Vision, divisions, brand, personas, functional/non-functional scope, localization, PWA, success metrics |
| 2 | Software Requirements Specification | [02-SRS.md](./02-SRS.md) | External interfaces, state machines, server-side rules, accounting invariants, validation, error handling, SLAs |
| 3 | Full Website Sitemap & Navigation | [03-SITEMAP-AND-NAVIGATION.md](./03-SITEMAP-AND-NAVIGATION.md) | All 29 public pages, Homepage sections, portal routes, and 47-item collapsible Admin Sidebar |
| 4 | All 26 Module Specifications | [04-MODULE-SPECIFICATIONS.md](./04-MODULE-SPECIFICATIONS.md) | Exhaustive specifications for Modules 01–26 (fields, workflows, rules, reports, PDFs) |
| 5 | User Role & Permission Matrix | [05-RBAC-PERMISSION-MATRIX.md](./05-RBAC-PERMISSION-MATRIX.md) | 10 roles × 26 modules × 7 granular actions + branch/ownership RLS rules |
| 6 | Database Schema & ER Diagram | [06-DATABASE-SCHEMA-AND-ERD.md](./06-DATABASE-SCHEMA-AND-ERD.md) | Normalized PostgreSQL schema (all 11 domains), Mermaid ERDs, constraints, indexes, RLS patterns, RPCs |
| 7 | Screen-by-Screen UI/UX Plan | [07-UI-UX-SCREEN-PLAN.md](./07-UI-UX-SCREEN-PLAN.md) | Brand design system, theme strategy (dark public + light/dark admin), wireframes for major screens |
| 8 | System Architecture | [08-SYSTEM-ARCHITECTURE.md](./08-SYSTEM-ARCHITECTURE.md) | Tech stack compatibility validation, Mermaid architecture diagram, storage buckets, i18n, async jobs, repo layout |
| 9 | Phase-wise Development Roadmap | [09-DEVELOPMENT-ROADMAP.md](./09-DEVELOPMENT-ROADMAP.md) | Phases 0–10 with deliverables, dependencies, milestone approval gates, and effort estimates |
| 10 | Security & Data Privacy Plan | [10-SECURITY-AND-PRIVACY-PLAN.md](./10-SECURITY-AND-PRIVACY-PLAN.md) | Auth, MFA, RLS, signed URLs, webhook security, DPDP Act 2023 (minors <18), audit logs, backup & DR |
| 11 | Testing & Acceptance Checklist | [11-TESTING-AND-ACCEPTANCE-CHECKLIST.md](./11-TESTING-AND-ACCEPTANCE-CHECKLIST.md) | Test strategy (unit, pgTAP/RLS, E2E, load, security) + traceability for all 35 mandatory acceptance criteria |
| 12 | Free vs Paid Infrastructure Cost Estimate | [12-INFRASTRUCTURE-COST-ESTIMATE.md](./12-INFRASTRUCTURE-COST-ESTIMATE.md) | Verified current tier pricing & projections for 100 / 500 / 1,000 / 5,000 students in USD & INR |
| 13 | Business Details Required from Owner | [13-OWNER-INPUTS-REQUIRED.md](./13-OWNER-INPUTS-REQUIRED.md) | Actionable pre-build questionnaire covering legal, GST, courses, rooms, pricing, assets & third-party accounts |

---

## Key Architectural Decisions Highlighted for Approval

1. **Unified Database & Multi-Branch Ready:** Single Supabase PostgreSQL database with `organization_id`, `division_id`, and `branch_id` scoping on operational and financial tables so future branches never require a schema rewrite.
2. **Hosting Validation (Vercel Hobby Warning):** Vercel's Hobby (Free) tier prohibits commercial use. For a revenue-generating studio platform, we compare **Cloudflare Workers via OpenNext** (Free tier permits commercial use; Paid $5/mo offers generous limits and $0 egress) against **Vercel Pro** ($20/seat/mo) in [08-SYSTEM-ARCHITECTURE.md](./08-SYSTEM-ARCHITECTURE.md) and [12-INFRASTRUCTURE-COST-ESTIMATE.md](./12-INFRASTRUCTURE-COST-ESTIMATE.md).
3. **Media & Storage Split:** Heavy audio/video assets, LMS media, and project masters are stored in **Cloudflare R2** (10 GB free/mo, $0 egress) rather than PostgreSQL or high-egress object buckets, keeping scaling costs predictable. Separate public vs. private buckets protect student docs, minors' photos, and client masters.
4. **India-First Compliance:** Built around **DPDP Act 2023** (verifiable parental/guardian consent for students under 18, no default Aadhaar requirement, optional photo/video publication consent), **INR `NUMERIC(12,2)`** arithmetic, **double-entry balanced journals**, **Razorpay server-side order + HMAC webhook idempotency**, and **Meta official WhatsApp Business Cloud API** utility/marketing templates.
5. **No Fabricated Content:** Production CMS pages ship strictly with owner-verified facts, services, faculty credentials, reviews, equipment, and legal details. Any seed data used during development is explicitly flagged `is_demo_data = true` and purged prior to go-live.

---

## Owner Approval Gate (Sign-Off Checklist)

Please review the documents above and confirm before Phase 1 development begins:

- [ ] Approve overall scope (all 26 modules, 10 roles, 29 public pages)
- [ ] Confirm hosting preference (Cloudflare Workers Paid / OpenNext vs. Vercel Pro)
- [ ] Confirm storage strategy (Cloudflare R2 for media + Supabase Storage or R2 for private docs)
- [ ] Approve database architecture, double-entry accounting rules, and Student ID format
- [ ] Approve Phase 0–10 development roadmap and milestone review cadence
- [ ] Provide responses to [13-OWNER-INPUTS-REQUIRED.md](./13-OWNER-INPUTS-REQUIRED.md) (at minimum Section A & B for Phase 1 kickoff)
