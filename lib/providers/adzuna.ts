import { env } from '../env';
import type { Job } from '../types';

export async function searchAdzuna(query: string, location: string, countryOverride?: string): Promise<Job[]> {
  const appId = env.adzunaAppId();
  const appKey = env.adzunaAppKey();
  if (!appId || !appKey) return [];
  const country = (countryOverride || (location?.toLowerCase().includes('france') ? 'fr' : 'gb')).toLowerCase();
  const url = new URL(`https://api.adzuna.com/v1/api/jobs/${country}/search/1`);
  url.searchParams.set('app_id', appId);
  url.searchParams.set('app_key', appKey);
  url.searchParams.set('results_per_page', '40');
  url.searchParams.set('what', query);
  if (location && !/remote/i.test(location)) url.searchParams.set('where', location);
  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`Adzuna failed: ${res.status}`);
  const json = await res.json();
  return (json.results || []).map((j: any) => ({
    source: 'adzuna',
    source_external_id: String(j.id),
    title: j.title,
    company: j.company?.display_name,
    location: j.location?.display_name,
    url: j.redirect_url,
    description: j.description,
    salary_min: j.salary_min ? Math.round(j.salary_min) : null,
    salary_max: j.salary_max ? Math.round(j.salary_max) : null,
    currency: null,
    remote: /remote|anywhere|worldwide/i.test(`${j.title} ${j.location?.display_name} ${j.description}`),
    published_at: j.created || null,
    raw: j
  }));
}
