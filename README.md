# MOMENT — Make every moment count

A calm, cinematic, warm-gold-on-obsidian personal productivity platform built with Next.js (App Router), React, TypeScript, Tailwind CSS, Motion, Recharts, Lucide Icons, and Supabase.

## Features
- **Marketing Landing Page (`/`)**: Sticky glass navigation, scroll-driven hero with live interactive dashboard preview, sticky feature story, interactive 25m Focus sprint, insights bento, optional teams showcase, pricing config (`src/config/pricing.ts`), animated FAQ, and Open Graph metadata.
- **Authentication (`/login`, `/signup`)**: Split obsidian & amber light-field layout backed by Supabase Auth, plus automatic local mock fallback when Supabase env vars are omitted.
- **Full App (`/app/*`)**: Overview dashboard with customizable widget layout, Tasks (List + Kanban), Projects, Habits (monthly dot grid), Goals (progress arcs + milestones), Calendar (Day/Week/Month/Agenda), Focus Room, Insights, Notes, Team Workspaces, and Settings (with JSON export).
- **Zero AI features**: All metrics (`Attention Quality`, `Focus Stability`, `Deep Work Time`) are computed transparently using deterministic formulas.

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without Supabase environment variables, MOMENT automatically runs with built-in demo data and local persistence.

## Supabase Setup (Optional)
1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in the SQL Editor.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local`.
3. Optionally seed sample records:
```bash
npm run seed
```
