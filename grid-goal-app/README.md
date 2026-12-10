# Grid Goal App

Turn one big goal into a 9x9 grid (1 goal, 8 pillars, 64 actions), then a dated plan and a 30-second daily check-in.

**Status: Weekend 1 (Foundation).** Magic-link login, protected `/app`, database schema with row-level security, goal intake form, saved goal on `/app`.

Stack: Next.js 15 (App Router, TypeScript), Tailwind v4, Supabase (auth + Postgres), Vercel.

## Project layout

```
src/
  middleware.ts                 Refreshes the Supabase session; redirects /app/* to /login when logged out
  lib/supabase/server.ts        Supabase client for server components, actions, route handlers
  lib/supabase/middleware.ts    Session refresh + route protection
  app/page.tsx                  Landing page
  app/login/                    Email form -> server action -> signInWithOtp
  app/auth/confirm/route.ts     Magic-link landing: exchanges code / token for a session
  app/auth/signout/route.ts     POST to log out
  app/app/layout.tsx            Auth guard + header for the protected area
  app/app/page.tsx              Shows saved goals
  app/app/goals/new/            Intake form + createGoal server action
supabase/migrations/            SQL schema (6 tables, RLS)
```

## Setup

### 1. Supabase project

1. Create a project at supabase.com.
2. **Run the migration.** Either:
   - Dashboard: SQL Editor, paste `supabase/migrations/20261210000000_init.sql`, Run. Or:
   - CLI: `npx supabase login && npx supabase link --project-ref <ref> && npx supabase db push`
3. **Auth > URL Configuration:**
   - Site URL: your Vercel URL (e.g. `https://grid-goal.vercel.app`)
   - Redirect URLs: add `http://localhost:3000/auth/confirm` and `https://<your-vercel-domain>/auth/confirm`
4. **Auth > Providers > Email:** make sure Email is enabled.
5. **Project Settings > API:** copy the Project URL and the `anon` public key.

**Optional, recommended for phones:** the default magic link only works when opened in the same browser that requested it (PKCE). To make links work from any device or email app, edit **Auth > Email Templates > Magic Link** and use this link:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">Log in</a>
```

The `/auth/confirm` route handles both styles.

**Email limits:** Supabase's built-in email sender is rate-limited to a few emails per hour and meant for testing. Before inviting other users, set up custom SMTP (Resend works) under **Auth > SMTP Settings**.

### 2. Local development

```bash
cp .env.example .env.local   # fill in the two Supabase values
npm install
npm run dev                  # http://localhost:3000
```

### 3. Deploy to Vercel

1. Import the repo in Vercel. If this app lives in a subfolder, set **Root Directory** to `grid-goal-app`.
2. Add the environment variables below (Production and Preview).
3. Deploy, then add the deployed `/auth/confirm` URL to Supabase redirect URLs (step 1.3).

## Environment variables

| Variable | Needed for | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Weekend 1 | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Weekend 1 | Supabase `anon` public key |
| `NEXT_PUBLIC_SITE_URL` | Optional | Base URL for magic-link redirects. Defaults to the request host. |
| `SUPABASE_SERVICE_ROLE_KEY` | Weekend 3+ | Server only. Cron jobs and Stripe webhook. |
| `ANTHROPIC_API_KEY` | Weekend 2 | Grid, plan and review prompts |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Weekend 4 | Checkout + webhook |
| `RESEND_API_KEY` | Weekend 4 | Reminder and review emails |

## Data model and security

Six tables: `profiles`, `goals`, `pillars`, `actions`, `checkins`, `weekly_reviews`. Every table has RLS:

- `profiles`: one row per user, created automatically on signup by a trigger. Users can read their row and edit only `name` and `timezone`. `plan_tier` and `stripe_customer_id` can only be changed with the service role key (Stripe webhook).
- `goals`: users read and write only rows where `user_id` is their own.
- `pillars`, `actions`, `checkins`: access follows ownership of the parent goal.
- `weekly_reviews`: users can read theirs and set `accepted`. Rows are created by the weekly cron job with the service role key.
- The `anon` role has no access to any app table.

The migration was tested against Postgres 16 with a stubbed `auth` schema: cross-user reads return nothing, spoofed inserts are rejected, and users cannot upgrade their own `plan_tier`.
