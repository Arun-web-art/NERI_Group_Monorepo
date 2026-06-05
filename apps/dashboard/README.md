# NERI Group — Intelligence Dashboard

Admin operations dashboard for the NERI Group predictive sports intelligence platform.

## Overview

This dashboard is a **separate Vite/React application** that runs alongside the main NERI frontend website. It shares the same design system (dark luxury aesthetic, teal/orange palette, Space Grotesk typography) but is fully independent.

### What it includes

| Page | Path | Purpose |
|---|---|---|
| Overview | `/dashboard` | KPIs, record snapshot, rolling units chart |
| Today's Card | `/dashboard/card` | Add/manage/publish picks for the day |
| Proof Wall | `/dashboard/proof` | Full analytics, cumulative charts, performance breakdown |
| Archive | `/dashboard/archive` | Searchable history of all published cards |
| Subscribers | `/dashboard/subscribers` | Active paying subscribers ($99/week) |
| Waitlist | `/dashboard/waitlist` | Early access signups — approve/reject/export |
| Inquiries | `/dashboard/contacts` | Contact form submissions, email reply |
| Settings | `/dashboard/settings` | API config, publishing preferences |

---

## Setup

### 1. Install dependencies

```bash
cd dashboard
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
VITE_API_BASE_URL=https://your-neri-backend.vercel.app
```

This points to the **same backend** used by the main frontend (`neri-backend`).

### 3. Run locally

```bash
npm run dev
# Runs on http://localhost:5175
```

### 4. Build for production

```bash
npm run build
```

---

## Architecture

```
dashboard/
├── src/
│   ├── components/
│   │   ├── ui/            # Shared design primitives (Button, Badge, StatCard…)
│   │   ├── layout/        # Sidebar, Topbar, DashboardLayout
│   │   └── charts/        # Recharts wrappers (PerformanceCharts)
│   ├── pages/             # One file per route
│   ├── services/          # api.ts — all Axios service functions
│   ├── hooks/             # useQueries.ts — React Query hooks
│   ├── store/             # Zustand (auth + UI state)
│   ├── types/             # Shared TypeScript interfaces
│   ├── lib/               # utils.ts — formatting, helpers
│   └── styles/            # globals.css — full NERI design system
```

## Backend API Endpoints Expected

The dashboard calls these routes (all on the same backend as the main site):

```
POST /api/admin/auth/login
GET  /api/admin/auth/me
GET  /api/admin/dashboard/stats
GET  /api/cards/today
GET  /api/cards/archive
POST /api/admin/picks
PATCH /api/admin/picks/:id/status
DELETE /api/admin/picks/:id
POST /api/admin/cards/:id/publish
GET  /api/proof/summary
GET  /api/proof/history
GET  /api/admin/subscribers
GET  /api/admin/waitlist
PATCH /api/admin/waitlist/:id
GET  /api/admin/contacts
PATCH /api/admin/contacts/:id/read
```

> **Demo mode**: All pages show realistic mock data when the API is unavailable — the UI works fully without a live backend connection.

## Design System

Matches the NERI frontend exactly:
- **Colours**: `#07111A` bg · `#00D2C6` teal · `#F06423` orange · `#E8EDF2` silver
- **Fonts**: Space Grotesk (headings) · Inter (body)
- **Style**: Glassmorphism, dark luxury, premium analytics aesthetic

## Ports

| App | Port |
|---|---|
| Frontend (main site) | 5173 |
| Dashboard | 5175 |
| Backend API | 5000 / 5001 |
