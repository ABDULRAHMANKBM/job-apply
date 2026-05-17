# Architecture

## Stack

- Next.js App Router for UI and API routes.
- Supabase Postgres for jobs, events, and runtime configuration.
- GitHub Actions cron for scheduled discovery.
- Telegram Bot API for notifications.
- Provider modules under `lib/providers`.

## Flow

```txt
GitHub Actions or /search page
        ↓
/api/cron/discover or /api/search
        ↓
get config from Supabase
        ↓
search enabled providers
        ↓
score/filter jobs
        ↓
insert into jobs table
        ↓
duplicate jobs are skipped by unique(source, source_external_id) and unique(url)
        ↓
manual mode: send Telegram link
        ↓
auto-apply mode: call AUTO_APPLY_WEBHOOK_URL and store proof
```

## Provider design

Every provider returns the same `Job` shape. This keeps dedupe, scoring, Telegram, and tracking independent from each source.

Provider categories:

- `api`: fetchable structured data.
- `rss`: fetchable but less structured data.
- `manual_link`: reliable real-time search links, no scraping.
- `paid_api`: paid/limited provider skipped unless `allow_paid_providers = true`.

## Why LinkedIn/Indeed/HelloWork are manual links

They are important job platforms, but they do not provide simple free public job-search extraction APIs for normal developers. The reliable and safe implementation is to generate direct search links, notify you on Telegram, and let you apply manually. For automated structured data from those ecosystems, connect a paid aggregator such as JSearch, SerpApi, Apify, Bright Data, Coresignal, or a direct partner API when you have approved access.

## Auto-apply design

Auto-apply is intentionally provider-based only.

The app sends the saved job to `AUTO_APPLY_WEBHOOK_URL`:

```json
{
  "job": {},
  "requested_at": "2026-05-15T00:00:00.000Z"
}
```

Expected response:

```json
{
  "applied": true,
  "proof_url": "https://...",
  "proof_note": "Application submitted through approved provider"
}
```

If the webhook is missing or returns failure, the job is saved as `ready_to_apply`.
