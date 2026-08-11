# Ledger — Offline Invoice Studio

A modern, fully **offline-first** invoice management app built with Next.js 16, TypeScript, Tailwind CSS v4, and Framer Motion. All data is stored locally in your browser via `localStorage` — no backend, no database, no sign-up. Works completely offline once loaded.

![Ledger](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-v4-38bdf8) ![Offline](https://img.shields.io/badge/Offline-first-emerald)

## Features

- **Dashboard** — Animated stat cards (revenue, outstanding, overdue, drafts), a 6-month revenue area chart, status-breakdown bars, and a recent-invoices feed.
- **Invoices** — Searchable & sortable list with animated status-filter tabs, per-row actions (view, edit, duplicate, quick status change, delete), and confirmation dialogs.
- **Invoice Editor** — Dynamic line items with add/remove/reorder, live subtotal/discount/tax/total calculation, and a client + status selector.
- **Invoice Preview** — Print-ready layout with company branding, bill-to details, line items, totals, and notes. One-click **Print / PDF** via the browser.
- **Clients** — Card grid with per-client invoice counts and paid revenue; add/edit/delete with cascading invoice cleanup.
- **Settings** — Company profile, currency picker (8 currencies), default tax rate, invoice prefix, light/dark theme, JSON backup export/import, and reset.
- **Polish** — Smooth page transitions, layout animations, sticky sidebar, mobile hamburger drawer + floating action button, and toast notifications.

## Tech Stack

| Layer | Technology |
|------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 + shadcn/ui (New York) |
| State | Zustand (with `localStorage` persistence) |
| Animation | Framer Motion |
| Charts | Recharts |
| Icons | lucide-react |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18.18+ or [Bun](https://bun.sh/) (recommended)

### Install & Run

```bash
# Install dependencies
bun install

# Start the dev server
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Other Scripts

```bash
bun run build   # Production build
bun run start   # Start production server
bun run lint    # Run ESLint
```

> No environment variables are required — the app is 100% client-side and stores everything in `localStorage`.

## Deploy to Vercel

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Vercel auto-detects Next.js — keep the defaults:
   - **Build Command:** `next build`
   - **Output Directory:** `.next`
4. Click **Deploy**. That's it — no env vars to configure.

## Data & Privacy

- All invoices, clients, and settings live in your browser's `localStorage` under the key `invoice-app-storage`.
- Nothing is ever sent to a server.
- Use **Settings → Export backup** to download a JSON snapshot, and **Import backup** to restore it.

## Project Structure

```
src/
├── app/
│   ├── globals.css        # Theme tokens + print styles
│   ├── layout.tsx         # Root layout with theme + toast providers
│   ├── page.tsx           # App shell, view routing, mobile nav
│   └── api/route.ts       # Sample API route
├── components/
│   ├── app-sidebar.tsx    # Desktop sidebar nav
│   ├── mobile-nav.tsx     # Mobile hamburger drawer + FAB
│   ├── status-badge.tsx   # Invoice status badges
│   ├── theme-provider.tsx # next-themes wrapper
│   ├── invoices/          # Form + preview dialogs and stores
│   ├── views/             # Dashboard, Invoices, Clients, Settings
│   └── ui/                # shadcn/ui component library
├── hooks/                 # use-toast, use-mobile
└── lib/
    ├── store.ts           # Zustand store (localStorage persistence)
    ├── types.ts           # Domain types
    └── utils.ts           # Helpers (currency, date, id)
```

## License

MIT
