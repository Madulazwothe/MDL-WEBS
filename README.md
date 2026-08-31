# MDL Plumbing and Projects — Client & Ops Platform

Customer portal (request quotes, track bookings, view invoices) plus staff and
admin dashboards, built on Next.js 16 + Supabase.

## Stack

- Next.js 16 (App Router, Server Actions) + React 19 + TypeScript
- Tailwind CSS v4 — brand tokens live in `src/app/globals.css`
- Supabase (Postgres, Auth, Row Level Security)
- Fonts: Space Grotesk, IBM Plex Sans, IBM Plex Mono (loaded via Google Fonts `<link>` tags in `src/app/layout.tsx` — swap for `next/font/google` any time)

## 1. Create the Supabase project

1. Create a project at [supabase.com](https://supabase.com) (South Africa isn't a
   region option yet — `af-south-1` / Cape Town, if available on your plan, is
   the closest for latency).
2. Open **SQL Editor** and run the entire contents of
   `supabase/migrations/0001_init.sql`. This creates every table, RLS policy,
   trigger, and seeds the current service catalogue.
3. Under **Project Settings → API**, copy the Project URL, `anon public` key,
   and `service_role` key.

## 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the three Supabase values.
`SUPABASE_SERVICE_ROLE_KEY` is server-only — it's what lets the admin portal
create staff accounts. Never expose it to the browser or commit it.

## 3. Install and run

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## 4. Create your first admin account

There's no public "sign up as admin" — that's intentional. To bootstrap:

1. Sign up normally at `/signup`. This creates a `customer` account.
2. In the Supabase SQL Editor:
   ```sql
   update profiles set role = 'admin' where id = '<your user id from auth.users>';
   ```
3. Log out and back in — you'll land in `/admin`.

From there, use **Admin → Staff** to create staff/plumber accounts and other
admins — that flow uses the service role key, so no more manual SQL needed
after this one bootstrap step.

## 5. Deploy to Netlify

The repo already includes `netlify.toml` and `@netlify/plugin-nextjs`, which is
Netlify's official Next.js runtime — it handles Server Actions, middleware,
and everything else this app uses. You don't need to configure anything
beyond environment variables.

1. Push this project to a GitHub (or GitLab/Bitbucket) repo.
2. In Netlify: **Add new site → Import an existing project**, pick the repo.
   Netlify reads `netlify.toml` automatically — build command and plugin are
   already set.
3. Before the first deploy, go to **Site configuration → Environment
   variables** and add the same three values from `.env.local`:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY`.
4. Deploy. Netlify gives you a `*.netlify.app` URL when it's done (add a
   custom domain later under **Domain management**).

## How the roles work

- **Customer** — signs up, requests quotes, tracks bookings, views invoices.
- **Staff** — sees jobs assigned to them, moves a job from scheduled → in
  progress → completed, and logs notes.
- **Admin** — reviews and prices quote requests, converts accepted quotes into
  bookings, assigns staff, manages the service catalogue and invoices, and
  creates staff/admin accounts.

Role is stored on `profiles.role` and enforced two ways: Row Level Security in
Postgres (the real security boundary — see `supabase/migrations/0001_init.sql`)
and route-level redirects in each section's `layout.tsx` (for UX, so people
don't even see a page they can't act on).

## Caching

- `getCurrentProfile()` and most per-user reads in `src/lib/data.ts` use
  React's `cache()` — within a single request, the layout's nav and the page's
  content share one Supabase round trip instead of two.
- `getServices()` uses `unstable_cache` — the catalogue is shared across every
  visitor and cached for 5 minutes, and the admin "save service" action calls
  `updateTag("services")` to invalidate it immediately, so edits show up
  right away instead of waiting out the timer.

## Extending it

- **Payments**: invoices currently track status manually (`sent` → `paid`
  via **Admin → Invoices → Mark paid**). Wiring up PayFast or Ozow means
  adding a checkout redirect and a webhook route that calls the same
  "mark paid" update.
- **Notifications**: there's no email/SMS on status changes yet. Supabase
  Edge Functions or a Postgres webhook on `bookings`/`quote_requests` updates
  would be the natural place to add that.
