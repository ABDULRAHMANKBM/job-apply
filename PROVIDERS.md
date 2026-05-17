# Job Providers

## Free, fetchable providers included

| Provider | Type | Key needed | Notes |
|---|---:|---:|---|
| Remotive | API | No | Remote jobs API. Good for software roles. Keep direct links back to Remotive. |
| Arbeitnow | API | No | Free Europe/remote job-board API. |
| RemoteOK | API | No | Public JSON feed. Keep direct RemoteOK links. |
| The Muse | API | No | Public jobs/company API. |
| We Work Remotely | RSS | No | RSS feed; less structured, but useful for remote jobs. |
| Greenhouse boards | API | No | Fetches public jobs only from configured company slugs. |
| Lever boards | API | No | Fetches public jobs only from configured company slugs. |

## Free/API-key providers included

| Provider | Env vars | Cost | How to get access |
|---|---|---:|---|
| Adzuna | `ADZUNA_APP_ID`, `ADZUNA_APP_KEY` | Free tier/plan depends on account | Create an Adzuna developer account, create an app, copy app id/key. Set `adzuna_country` in config, e.g. `fr`, `gb`, `us`. |
| Jooble | `JOOBLE_API_KEY` | Free/partner access depends on approval | Request an API key from Jooble, then add it to Vercel env vars. |

## Paid or limited third-party providers included

These are disabled unless both are true:

1. The provider checkbox is enabled.
2. `allow_paid_providers` is enabled in Configuration.

| Provider | Env vars | Notes |
|---|---|---|
| JSearch / RapidAPI | `RAPIDAPI_KEY` | Aggregated job search API. Often covers multiple sources depending on plan. Use it when you want wider coverage without scraping yourself. |
| SerpApi Google Jobs | `SERPAPI_API_KEY` | Fetches Google Jobs results. Useful for country/location coverage. Usually paid after trial/free allowance. |

## Manual-search providers included

These do not scrape. They generate real-time search links and send them to Telegram for you to open and apply manually.

| Provider | Countries/config | Why manual? |
|---|---|---|
| Indeed | `indeed_countries`: `fr`, `ae`, `qa`, `sa`, `de`, `gb`, `us`, etc. | Indeed does not provide a normal public job-search extraction API. |
| LinkedIn Jobs | location field | LinkedIn job search extraction is not available as a public API; official APIs are gated and mainly for posting/apply integrations. |
| HelloWork | France/location field | No simple public job-search API is included; manual links avoid fragile scraping. |

## Recommended default setup

For 100% free hosting and no paid keys:

```txt
remotive = on
arbeitnow = on
remoteok = on
themuse = on
weworkremotely = on
indeed_manual = on
linkedin_manual = on
hellowork_manual = on
allow_paid_providers = off
```

For stronger coverage later:

```txt
adzuna = on with keys
jooble = on with key
jsearch = on with RapidAPI key and allow_paid_providers = on
serpapi_google_jobs = on with SerpApi key and allow_paid_providers = on
```
