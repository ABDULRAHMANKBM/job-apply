# Free Deployment Guide

## 1. Create Supabase project

Use the Supabase free plan.

Then open SQL Editor and run:

```txt
supabase/schema.sql
```

Copy:

- Project URL
- anon public key
- service role key

## 2. Create Telegram bot

1. Open Telegram.
2. Message `@BotFather`.
3. Create a new bot.
4. Copy the bot token.
5. Send a message to your bot.
6. Get your chat id using Telegram `getUpdates` or a chat-id helper bot.

## 3. Deploy to Vercel

1. Push the project to GitHub.
2. Import it in Vercel.
3. Add these environment variables:

```txt
ADMIN_TOKEN=long-random-password
CRON_SECRET=long-random-secret
NEXT_PUBLIC_APP_URL=https://your-vercel-app.vercel.app
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...
```

Optional provider keys:

```txt
ADZUNA_APP_ID=...
ADZUNA_APP_KEY=...
JOOBLE_API_KEY=...
RAPIDAPI_KEY=...
SERPAPI_API_KEY=...
AUTO_APPLY_WEBHOOK_URL=...
```

## 4. Add GitHub Actions secrets

In GitHub repository settings, add:

```txt
JOBPILOT_APP_URL=https://your-vercel-app.vercel.app
CRON_SECRET=same-as-vercel-cron-secret
```

The included workflow runs every 6 hours and can be triggered manually.

## 5. Configure from the UI

Go to:

```txt
/config
```

Paste your admin token, then configure:

- keywords
- excluded keywords
- locations
- minimum salary
- enabled providers
- paid provider access
- Indeed countries
- Greenhouse/Lever company slugs
- auto-apply mode

## 6. Run first search

Go to:

```txt
/search
```

Run a search and check Telegram.

## Updated deployment flow with migrations

### 1. Create Supabase database

1. Go to Supabase.
2. Create a new free project.
3. Save the database password somewhere safe.
4. Open Project Settings → Database → Connection string → URI.
5. Copy the URI and replace `[YOUR-PASSWORD]` with your real database password.

This value becomes:

```bash
DATABASE_URL=postgresql://postgres.xxxxx:YOUR_PASSWORD@aws-0-region.pooler.supabase.com:6543/postgres
DB_SSL=true
```

### 2. Create local `.env.local`

```bash
cp .env.example .env.local
```

Fill at least:

```bash
ADMIN_TOKEN=long-random-admin-token
CRON_SECRET=long-random-cron-secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
DATABASE_URL=your-supabase-postgres-uri
DB_SSL=true
```

### 3. Run migrations

```bash
npm install
npm run db:check
npm run migrate
```

### 4. Deploy to Vercel

Add these Vercel environment variables:

```bash
ADMIN_TOKEN
CRON_SECRET
NEXT_PUBLIC_APP_URL
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
TELEGRAM_BOT_TOKEN
TELEGRAM_CHAT_ID
ADZUNA_APP_ID
ADZUNA_APP_KEY
JOOBLE_API_KEY
RAPIDAPI_KEY
SERPAPI_API_KEY
AUTO_APPLY_WEBHOOK_URL
```

Do not add `DATABASE_URL` to Vercel unless you specifically want to run migrations from Vercel. The app itself uses Supabase URL + service role key.

### 5. Add GitHub Actions secrets

Required for the scheduled search workflow:

```bash
JOBPILOT_APP_URL=https://your-project.vercel.app
CRON_SECRET=same-value-as-vercel
```

Optional if you later add migration workflow:

```bash
DATABASE_URL=your-supabase-postgres-uri
DB_SSL=true
```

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
