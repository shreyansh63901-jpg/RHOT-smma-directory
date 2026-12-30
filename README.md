# SMMA India Directory

A city-wise marketplace and comparison directory for Social Media Marketing Agencies (SMMAs) across India, powered by **Supabase** (Mumbai `ap-south-1`) and deployed on **Vercel**.

- **Live Production URL:** https://smmaindia.vercel.app
- **GitHub Repository:** `shreyansh63901-jpg/RHOT-smma-directory`

## Features

- **8 Launch Cities, 80+ Agencies** — Delhi, Mumbai, Bangalore, Hyderabad, Pune, Jaipur, Lucknow, and Ahmedabad, synced live from Supabase.
- **Smart Search & Multi-Facet Filtering** — Global keyword search, state/city routing (`#smma/<state>/<city>` and `#directory`), price slider, minimum rating radios, service filters, verified toggle, active filter chips, and grid/list views.
- **Transparent 100-Point Ranking Engine** — Live SVG circular score gauge and factor-by-factor breakdown on every agency profile (rating, review volume, verification, portfolio, profile completeness, experience, responsiveness).
- **Side-by-Side Compare & Shortlist** — Compare up to 3 agencies via the floating compare dock and save favorites locally (`localStorage`).
- **Lead Capture, Reviews & Agency Submissions** — Validated Quote Request form (`leads`), interactive star-rating Review submissions (`reviews` moderated as `pending`), Agency listing submissions (`agencies` as `draft` with `agency_services` and `agency_industries`), and a Supabase-backed Contact form (`contact_messages`).
- **Light / Dark Mode & Motion** — Persisted theme toggle with `prefers-color-scheme` support, scroll-reveal choreography, animated counters, skeleton shimmer loading, spotlight card hovers, and `prefers-reduced-motion` accessibility.

## Project Structure

```
.
├── index.html                        # Semantic HTML shell, SEO meta, views & modals
├── assets/
│   ├── styles.css                    # Design tokens, dark mode & GPU-composited animations
│   └── app.js                        # XSS-safe SPA logic, Supabase sync & interactions
├── supabase/
│   └── hardening_migration.sql       # Indexes, column privacy grants, RLS & contact_messages
├── vercel.json                       # Security & caching headers
└── README.md
```

## Security & Backend Notes

- All dynamic strings rendered in the DOM pass through `escapeHtml()`; outbound links pass through `safeUrl()` (`http:` / `https:` only).
- `public.reviews` restricts anonymous `SELECT` away from `reviewer_email` to protect reviewer privacy (DPDP Act 2023).
- `public.agency_services` and `public.agency_industries` permit inserts only for newly created `draft` agencies (within 5 minutes of creation).
- `public.leads`, `public.reviews`, and `public.contact_messages` enforce server-side length/status checks via RLS and client-side honeypot anti-spam fields.
- All 7 foreign keys have covering indexes plus composite directory/review indexes.

## Local Preview

Since this is a zero-build static site, serve the folder with any static server:

```bash
npx serve .
```

## Deployment

Connected directly to Vercel (`rhot-smma-directory` → `smmaindia.vercel.app`) with zero build configuration required.
