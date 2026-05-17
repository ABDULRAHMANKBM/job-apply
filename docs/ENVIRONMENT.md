# Environment variables

Use `.env.local` for local development, Vercel Environment Variables for deployment, and GitHub Actions Secrets for the cron/migration workflow.

## Required

| Name | Where to add | Used for | How to get it |
|---|---|---|---|
| `ADMIN_TOKEN` | Local, Vercel | Protects the dashboard API/config/search pages | Make a long random string yourself. Example: run `openssl rand -hex 32`. |
| `CRON_SECRET` | Local, Vercel, GitHub Actions | Protects `/api/cron/discover` | Make another long random string. Use the same value in Vercel and GitHub Actions. |
| `NEXT_PUBLIC_APP_URL` | Local, Vercel, GitHub Actions | Public app URL for cron calls and links | Local: `http://localhost:3000`. Vercel: `https://your-project.vercel.app`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Local, Vercel | Supabase project URL | Supabase Dashboard → Project Settings → API → Project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Local, Vercel | Supabase browser-safe anon key | Supabase Dashboard → Project Settings → API → anon public key. |
| `SUPABASE_SERVICE_ROLE_KEY` | Local, Vercel | Server-side DB writes/reads | Supabase Dashboard → Project Settings → API → service_role key. Keep secret. |
| `DATABASE_URL` | Local, GitHub Actions only | Runs migrations with `npm run migrate` | Supabase Dashboard → Project Settings → Database → Connection string → URI. Replace `[YOUR-PASSWORD]`. |
| `DB_SSL` | Local, GitHub Actions | SSL behavior for migrations | Use `true` for Supabase. Use `false` only for local Postgres. |

## Telegram

| Name | Required? | Used for | How to get it |
|---|---:|---|---|
| `TELEGRAM_BOT_TOKEN` | Optional but recommended | Sends job alerts | Telegram → talk to `@BotFather` → `/newbot` → copy token. |
| `TELEGRAM_CHAT_ID` | Optional but recommended | Target chat/user/group | Send a message to your bot, then open `https://api.telegram.org/bot<token>/getUpdates` and copy `chat.id`. |

## Optional job provider keys

| Name | Provider | Free or paid? | How to get it |
|---|---|---|---|
| `ADZUNA_APP_ID` | Adzuna | Free tier available, limits depend on account | Create an Adzuna developer account and create an app. |
| `ADZUNA_APP_KEY` | Adzuna | Free tier available | Same Adzuna developer page. |
| `JOOBLE_API_KEY` | Jooble | Usually free/approval-based depending on usage | Request API access from Jooble. |
| `RAPIDAPI_KEY` | JSearch/RapidAPI | Usually limited free tier, paid for serious use | Create RapidAPI account, subscribe to JSearch, copy `X-RapidAPI-Key`. |
| `SERPAPI_API_KEY` | SerpApi Google Jobs | Limited free trial, paid for serious use | Create SerpApi account, copy API key. |

## Optional auto-apply

| Name | Required? | Used for |
|---|---:|---|
| `AUTO_APPLY_WEBHOOK_URL` | Only if `auto_apply_enabled=true` | The system sends the saved job to your own safe apply provider. The provider must return `{ "applied": true, "proof_url": "..." }` or `{ "applied": false, "proof_note": "..." }`. |

## Do not commit these files

Never commit `.env`, `.env.local`, or any real secret values.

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
