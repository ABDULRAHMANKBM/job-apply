# JobPilot AI

JobPilot AI is a free-hostable job discovery assistant built with Next.js, Supabase Postgres, GitHub Actions cron, and Telegram notifications.

It is designed to help you find relevant software jobs, avoid duplicate applications, and keep a clean application history.

## What it does

- Searches enabled providers using your keywords and locations.
- Scores jobs against your specialty.
- Filters excluded keywords and minimum salary.
- Saves jobs in Supabase to prevent duplicates.
- Sends Telegram alerts.
- Supports manual mode and provider-based auto-apply mode.
- Stores configuration in the database, so changes do not require redeploying.
- Supports paid providers behind a global enable/disable flag.

## Important limitation

This project does not fake-login to LinkedIn, Indeed, HelloWork, Glassdoor, or other protected sites. That approach is fragile and can violate platform rules. Those platforms are included as manual-search links unless you connect a legitimate API/partner provider.

## Providers

Read `PROVIDERS.md` for the full list.

Included now:

- Remotive
- Arbeitnow
- RemoteOK
- The Muse
- We Work Remotely RSS
- Adzuna
- Jooble
- JSearch/RapidAPI
- SerpApi Google Jobs
- Indeed manual country links: France, UAE, Qatar, Saudi, Germany, UK, US, etc.
- LinkedIn manual links
- HelloWork manual links
- Greenhouse company boards
- Lever company boards

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open:

```txt
http://localhost:3000
```

## Database

Create a Supabase project, then run:

```txt
supabase/schema.sql
```

## Deployment

Read `DEPLOYMENT.md`.

## Database migrations

This version includes real SQL migrations. Use:

```bash
npm run db:check
npm run migrate
```

Read `MIGRATIONS.md` and `docs/ENVIRONMENT.md` before deployment.

## Admin login protection

The website is admin-only. Visitors are redirected to `/login` until they authenticate.

Add these values to `.env.local` and to Vercel Environment Variables:

```env
ADMIN_EMAIL=abdulrahman.alkasar@gmail.com
ADMIN_PASSWORD=your-admin-password
ADMIN_TOKEN=long-random-session-secret
```

`ADMIN_TOKEN` is still required. It is used as the protected admin session cookie value and can still be used as a Bearer token for API calls.

After changing any of these values, restart the Next.js server.
