import { env } from '../env';
import type { Job } from '../types';

export async function searchJSearch(query: string, location: string): Promise<Job[]> {
  const key = env.rapidApiKey();
  if (!key) return [];
  const url = new URL('https://jsearch.p.rapidapi.com/search');
  url.searchParams.set('query', `${query} ${location || ''}`.trim());
  url.searchParams.set('page', '1');
  url.searchParams.set('num_pages', '1');
  url.searchParams.set('date_posted', 'month');
  const res = await fetch(url, {
    headers: {
      'X-RapidAPI-Key': key,
      'X-RapidAPI-Host': 'jsearch.p.rapidapi.com'
    },
    next: { revalidate: 0 }
  });
  if (!res.ok) throw new Error(`JSearch/RapidAPI failed: ${res.status}`);
  const json = await res.json();
  return (json.data || []).map((j: any) => ({
    source: 'jsearch',
    source_external_id: j.job_id || j.job_apply_link || j.job_google_link,
    title: j.job_title,
    company: j.employer_name,
    location: [j.job_city, j.job_state, j.job_country].filter(Boolean).join(', ') || null,
    url: j.job_apply_link || j.job_google_link,
    description: j.job_description,
    salary_min: j.job_min_salary || null,
    salary_max: j.job_max_salary || null,
    currency: j.job_salary_currency || null,
    remote: Boolean(j.job_is_remote) || /remote|anywhere|work from home/i.test(`${j.job_title} ${j.job_description}`),
    published_at: j.job_posted_at_datetime_utc || null,
    raw: j
  }));
}
