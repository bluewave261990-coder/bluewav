# 12 — Free vs Paid Infrastructure Cost Estimate

> **Important Note:** Prices reflect verified public list pricing as of late 2026 (exclusive of local GST where applicable). Exchange rate used for indicative INR display: **1 USD ≈ ₹85** (actual billed INR varies with FX rate and bank markup). **No paid service will be subscribed without owner approval.**

---

## 1. Free-Tier Compatibility vs Production Limits

| Service | Free Tier Allowance | Suitable for Dev / MVP? | Critical Production Limitation / Upgrade Trigger |
|---|---|---|---|
| **Supabase (PostgreSQL + Auth)** | 500 MB DB, 1 GB storage, 5 GB origin + 5 GB cached egress, 50k MAUs, **pauses after 7 days idle**, **no daily backups** | ✅ Dev/Testing only | **Upgrade to Pro ($25/mo)** before accepting real students/payments (always-on, 8 GB DB, daily 7-day backups, 250 GB egress). |
| **Cloudflare R2 (Media & Docs)** | **10 GB storage/mo**, 1M Class A writes, 10M Class B reads, **$0 egress** | ✅ Dev + early production | Beyond 10 GB: **$0.015/GB-mo** (transitioning to **$0.0185/GB-mo** starting Jan 2027) — still zero egress fees! |
| **Hosting Option A: Cloudflare Workers (OpenNext)** | 100k req/day, 10 ms CPU/req, **commercial use ALLOWED**, $0 egress | ✅ Dev + light launch | 10 ms CPU limit is tight for heavy SSR; **Workers Paid ($5/mo)** gives 10M req/mo + 30M CPU ms + up to 30s/5m CPU. |
| **Hosting Option B: Vercel** | Hobby ($0): 100 GB bandwidth, **commercial use NOT allowed** | ✅ Dev only | **Pro ($20/seat/mo)** required for commercial use; includes 1 TB bandwidth & $20 usage credit. |
| **Resend (Email)** | 3,000 emails/mo, **100 emails/day cap** | ✅ Dev + small academy | Upgrade to **Pro ($20/mo for 50k emails/mo)** once reminders exceed 100/day (e.g., fee due day at 500+ students). |
| **Razorpay (Payments)** | ₹0 setup, ₹0 AMC (eligible new merchants often get 0% up to ₹5L / 90 days promo) | ✅ Test Mode free | Standard: **2% + 18% GST = 2.36%** on domestic UPI/cards/netbanking; up to 3% + GST on Amex/Corp/Intl. |
| **WhatsApp Business Cloud API (Meta)** | First 1,000 free-form service replies/mo free; inbound user messages free | ✅ Dev test number | India **Utility** template: **~₹0.115/delivered msg**; **Marketing**: **~₹0.863/delivered msg** (+ optional BSP SaaS fee of ₹0 if direct Meta Cloud API, or ~₹999–₹2,999/mo if using Wati/Interakt/AiSensy). |
| **Error Monitoring (Sentry)** | Free Developer tier (5k errors/mo) | ✅ Yes | Upgrade (~$26/mo) only if high traffic/logs needed. |
| **Domain & SSL** | Cloudflare SSL free | Domain required | `.in` / `.com` domain: ~₹700–₹1,200/year (~₹80–₹100/mo). |

---

## 2. Scaling Cost Projections (Monthly Recurring Infrastructure — USD & INR)

*(Assumes **Recommended Hosting: Cloudflare Workers Paid + Cloudflare R2 + Direct Meta WhatsApp Cloud API**; Vercel Pro alternative shown below the table. **Excludes Razorpay %, which scales strictly with collected revenue**.)*

### Usage Assumptions per Tier
| Resource | 100 Students | 500 Students | 1,000 Students | 5,000 Students |
|---|---:|---:|---:|---:|
| Active Studio/Portal MAUs (students + parents + staff + clients) | ~220 | ~1,100 | ~2,200 | ~11,000 |
| PostgreSQL DB Size | ~0.3–0.8 GB | ~1.5–3 GB | ~3–6 GB | ~15–25 GB |
| Audio Storage (LMS + Portfolio + Submissions, MP3/M4A) | ~15 GB | ~60 GB | ~120 GB | ~550 GB |
| Video Storage (LMS tutorials + Client HD previews, compressed) | ~25 GB | ~120 GB | ~250 GB | ~1,000 GB |
| Total R2 Object Storage (+ docs/PDFs/backups) | **~45 GB** | **~200 GB** | **~400 GB** | **~1,650 GB** |
| Estimated R2 Bandwidth / Egress (Free on R2!) | ~60 GB | ~300 GB | ~700 GB | ~3,500 GB |
| Transactional Emails / mo | ~1,500 | ~8,000 | ~18,000 | ~90,000 |
| WhatsApp Utility Templates / mo | ~800 | ~4,000 | ~9,000 | ~45,000 |
| WhatsApp Marketing Templates / mo *(optional)* | ~200 | ~1,000 | ~2,000 | ~5,000 |

### Estimated Monthly Cost Breakdown

| Cost Line | 100 Students | 500 Students | 1,000 Students | 5,000 Students |
|---|---:|---:|---:|---:|
| **Supabase** (DB + Auth + Backups) | $25 *(Pro base)* | $25 *(Pro base)* | $25 + $100 *(Pro + PITR est.)*¹ | $25 + ~$50–$100 compute/DB + $100 PITR = ~$175–$225 |
| **Cloudflare Workers Paid** *(Hosting)* | $5 | $5 | $5–$8 | $15–$35 |
| **Cloudflare R2 Storage** *(after 10 GB free; $0 egress)* | ~$0.65 | ~$3.50 | ~$7.20 | ~$30.30 |
| **Resend Email** | $0 *(Free, keep batches <100/day)* or $20 *(Pro)* | $20 *(Pro 50k)* | $20 *(Pro 50k)* | $35 *(Pro 100k)* |
| **WhatsApp API** *(Direct Meta, excl. GST)* | ~₹265 (~$3.10) | ~₹1,325 (~$15.60) | ~₹2,760 (~$32.50) | ~₹9,490 (~$111.60) |
| **Domain / DNS (amortized)** | ~$1 | ~$1 | ~$1 | ~$2 |
| **Monitoring (Sentry)** | $0 | $0 | $0 | $26 *(optional)* |
| **Estimated Monthly Total (USD)** | **~$35 – $55** | **~$70** | **~$190 – $195** | **~$385 – $465** |
| **Estimated Monthly Total (INR, approx)** | **~₹3,000 – ₹4,700** | **~₹5,950** | **~₹16,150 – ₹16,600** | **~₹32,700 – ₹39,500** |
| **Estimated Annual Total (INR, approx)** | **~₹36k – ₹56k** | **~₹71k** | **~₹1.94L – ₹2.0L** | **~₹3.9L – ₹4.7L** |

> ¹ **PITR & Optional Add-ons:** On Supabase Pro, standard **daily backups (7-day retention)** are already included at **$25/mo** (keeping 1,000-student cost down at **~$90/mo / ~₹7,650/mo** if PITR is deferred). Adding **Supabase PITR** (point-in-time recovery, ~+$100/mo) is recommended once daily transaction volume grows past 1,000 students or heavy studio billing.  
> **If choosing Vercel Pro instead of Cloudflare Workers:** Add **+$15/mo** net difference (1 developer seat = $20/mo vs $5/mo) at 100–1,000 students, plus watch Fast Data Transfer overages if not proxying downloads via R2.  
> **If choosing a paid WhatsApp BSP (e.g., Wati/Interakt/AiSensy):** Add **~₹999–₹2,999/mo** on top of Meta's per-message fees. Using **Meta's direct WhatsApp Cloud API** saves this monthly SaaS fee because our platform already provides the inbox, templates, CRM, and automation!

---

## 3. Variable Payment Gateway Fees (Example at ₹2,500 Avg Monthly Fee)

At **Razorpay standard 2% + 18% GST = 2.36%**:

| Online Volume / Month | Students Paying Online | Gross Online Collection | Razorpay Fee (incl. GST) |
|---|---:|---:|---:|
| Small | 100 × ₹2,500 | ₹2,50,000 | ₹5,900 |
| Medium | 500 × ₹2,500 | ₹12,50,000 | ₹29,500 |
| Large | 1,000 × ₹2,500 | ₹25,00,000 | ₹59,000 |
| Scale | 5,000 × ₹2,500 | ₹1,25,00,000 | ₹2,95,000 |

*(Payments collected offline via cash, cheque, or direct bank transfer incur ₹0 gateway fees. High-volume merchants over ₹5L/mo can negotiate custom Razorpay rates.)*

---

## 4. Cost-Optimization Guardrails Built Into the System

1. **Zero-egress media delivery via R2** instead of serving MP3/MP4 files through Supabase Storage or Vercel bandwidth.
2. **Client-side image compression + WebP/AVIF** before CMS/gallery upload; recommended audio encoding (128–192 kbps MP3/M4A for streaming previews, lossless WAV strictly for paid master deliveries).
3. **Configurable quotas** per student submission & LMS video (or optionally hosting long unlisted YouTube tutorials for zero storage cost!).
4. **Pagination + cached aggregates** to keep Supabase Compute small until genuinely needed.
5. **No surprise charges:** Supabase **Spend Cap** enabled by default during initial growth phases.
