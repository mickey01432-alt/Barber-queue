# Mera Number — The Just-in-Time Barber Platform

Discover nearby barber shops, pick your preferred barber, join live queues (or scan a storefront QR code with zero app install), and track real-time estimated wait times.

## Tech Stack
- **Frontend:** Next.js 16 (App Router + Turbopack), React 19, TypeScript
- **Backend & Realtime:** Supabase (PostgreSQL, Auth, Row-Level Security, Realtime, RPC)
- **QR Codes:** `qrcode` package (generated per shop slug)

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

3. **Set up Supabase database**
   In the Supabase **SQL Editor**, run in order:
   1. `supabase/schema.sql` — creates all 14 tables, indexes, triggers, `create_queue_booking` RPC, grants, and RLS policies
   2. `supabase/seed.sql` — inserts pilot shops, barbers, statuses, and services

4. **Create & link real accounts**
   Sign up via `/register` (or Supabase Dashboard → Authentication → Users), then assign `super_admin`, `shop_owner`, and `barber` roles using the example SQL at the bottom of `supabase/seed.sql`.

5. **Run locally**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Key Routes
- `/` — Landing page
- `/q/[shopSlug]` — Instant QR booking page (no login required)
- `/login`, `/register` — Supabase Auth
- `/customer/*` — Discovery, booking, live queue tracking, history, notifications, profile
- `/barber/*` — Today's queue actions, walk-ins, break/leave, appointments, earnings
- `/shop/*` — Shop dashboard, live queue lanes, barbers & services CRUD, access control, settings & printable QR code
- `/admin/*` — Platform shop approvals, barbers, bookings, customers, queue monitor, settings
- `/about`, `/contact`, `/privacy`, `/terms` — Public info & legal pages

## Scripts
- `npm run dev` — Start development server
- `npm run build` — Create production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npx tsc --noEmit` — Run TypeScript type check

## Deploying to Vercel
1. Push your committed branch to GitHub.
2. Import the repository in Vercel.
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL` (your deployed production URL, e.g. `https://meranumber.vercel.app`)
4. Deploy. Demo preview login buttons are automatically disabled in production builds.
