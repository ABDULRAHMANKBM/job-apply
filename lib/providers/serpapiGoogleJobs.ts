import { env } from '../env';
import type { Job } from '../types';

export async function searchSerpApiGoogleJobs(query: string, location: string): Promise<Job[]> {
  const key = env.serpApiKey();
  if (!key) return [];
  const url = new URL('https://serpapi.com/search.json');
  url.searchParams.set('engine', 'google_jobs');
  url.searchParams.set('q', query);
  if (location) url.searchParams.set('location', location);
  url.searchParams.set('api_key', key);
  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`SerpApi Google Jobs failed: ${res.status}`);
  const json = await res.json();
  return (json.jobs_results || []).map((j: any) => ({
    source: 'serpapi_google_jobs',
    source_external_id: j.job_id || `${j.title}:${j.company_name}:${j.location}`,
    title: j.title,
    company: j.company_name,
    location: j.location,
    url: j.apply_options?.[0]?.link || j.share_link,
    description: j.description,
    salary_min: null,
    salary_max: null,
    currency: null,
    remote: /remote|anywhere|work from home/i.test(`${j.title} ${j.location} ${j.description}`),
    published_at: j.detected_extensions?.posted_at || null,
    raw: j
  })).filter((j: Job) => Boolean(j.url));
}
