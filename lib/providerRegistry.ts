import type { ProviderInfo, ProviderName } from './types';

export const providerRegistry: ProviderInfo[] = [
  { name: 'remotive', label: 'Remotive', mode: 'api', paid: false, needs_key: false, reliability: 'high', note: 'Free remote-job API. Best for remote tech jobs.' },
  { name: 'arbeitnow', label: 'Arbeitnow', mode: 'api', paid: false, needs_key: false, reliability: 'high', note: 'Free Europe/remote job-board API.' },
  { name: 'remoteok', label: 'RemoteOK', mode: 'api', paid: false, needs_key: false, reliability: 'medium', note: 'Free public remote jobs JSON endpoint.' },
  { name: 'themuse', label: 'The Muse', mode: 'api', paid: false, needs_key: false, reliability: 'medium', note: 'Public jobs API; useful as an extra source.' },
  { name: 'weworkremotely', label: 'We Work Remotely RSS', mode: 'rss', paid: false, needs_key: false, reliability: 'medium', note: 'RSS-based source. Good for remote jobs, less structured than APIs.' },
  { name: 'adzuna', label: 'Adzuna', mode: 'api', paid: false, needs_key: true, reliability: 'high', note: 'Official API. Requires free API credentials; country code is configurable.' },
  { name: 'jooble', label: 'Jooble', mode: 'api', paid: false, needs_key: true, reliability: 'high', note: 'Official API. Requires an API key.' },
  { name: 'jsearch', label: 'JSearch/RapidAPI', mode: 'paid_api', paid: true, needs_key: true, reliability: 'high', note: 'Third-party aggregator often covering LinkedIn/Indeed/Google Jobs depending on plan.' },
  { name: 'serpapi_google_jobs', label: 'SerpApi Google Jobs', mode: 'paid_api', paid: true, needs_key: true, reliability: 'high', note: 'Google Jobs results via SerpApi. Good fallback for many countries.' },
  { name: 'indeed_manual', label: 'Indeed country search links', mode: 'manual_link', paid: false, needs_key: false, reliability: 'manual', note: 'No public Indeed search API. Creates direct search links for configured countries like fr, ae, qa.' },
  { name: 'linkedin_manual', label: 'LinkedIn Jobs search links', mode: 'manual_link', paid: false, needs_key: false, reliability: 'manual', note: 'No public LinkedIn job-search API. Creates direct search links for manual review.' },
  { name: 'hellowork_manual', label: 'HelloWork France search links', mode: 'manual_link', paid: false, needs_key: false, reliability: 'manual', note: 'HelloWork has no simple public search API. Creates France search links.' },
  { name: 'greenhouse_boards', label: 'Greenhouse company boards', mode: 'api', paid: false, needs_key: false, reliability: 'high', note: 'Official public board API per company slug, e.g. stripe, notion.' },
  { name: 'lever_boards', label: 'Lever company boards', mode: 'api', paid: false, needs_key: false, reliability: 'high', note: 'Official public postings API per company slug, e.g. posthog, vercel.' }
];

export const paidProviders = providerRegistry.filter(p => p.paid).map(p => p.name) as ProviderName[];
export const providerDefaults = Object.fromEntries(providerRegistry.map(p => [p.name, ['remotive', 'arbeitnow', 'remoteok', 'themuse', 'weworkremotely', 'indeed_manual', 'linkedin_manual', 'hellowork_manual'].includes(p.name)])) as Record<ProviderName, boolean>;
