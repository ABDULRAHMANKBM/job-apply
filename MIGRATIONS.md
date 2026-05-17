# Database migrations

This project uses simple SQL migrations stored in `/migrations`.

## What the migration creates

Running `npm run migrate` creates:

- `public.app_config`
- `public.jobs`
- `public.application_events`
- `public.schema_migrations`
- `touch_updated_at()` trigger function
- update timestamp triggers
- default config row with `id = 1`

## Local migration steps

1. Copy the env template:

```bash
cp .env.example .env.local
```

2. Fill these values in `.env.local`:

```bash
DATABASE_URL=postgresql://postgres.xxxxx:YOUR_PASSWORD@aws-0-eu-west-3.pooler.supabase.com:6543/postgres
DB_SSL=true
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxx
SUPABASE_SERVICE_ROLE_KEY=xxxxx
ADMIN_TOKEN=your-long-random-token
CRON_SECRET=your-long-random-secret
```

3. Install packages:

```bash
npm install
```

4. Test DB connection:

```bash
npm run db:check
```

5. Run migrations:

```bash
npm run migrate
```

6. Start the app:

```bash
npm run dev
```

## Supabase note

Supabase already creates the physical database for you. These migrations create the tables, triggers, and default rows inside that database.

## Local PostgreSQL note

For local PostgreSQL, use a connection string like:

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/jobpilot
DB_SSL=false
```

Create the local database first:

```bash
createdb jobpilot
```
