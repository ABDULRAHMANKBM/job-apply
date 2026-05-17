import type { Job } from '../types';

export async function searchArbeitnow(_query: string): Promise<Job[]> {
  const res = await fetch('https://www.arbeitnow.com/api/job-board-api', { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`Arbeitnow failed: ${res.status}`);
  const json = await res.json();
  return (json.data || []).map((j: any) => ({
    source: 'arbeitnow',
    source_external_id: j.slug || j.url,
    title: j.title,
    company: j.company_name,
    location: j.location,
    url: j.url,
    description: stripHtml(j.description || ''),
    salary_min: null,
    salary_max: null,
    currency: null,
    remote: Boolean(j.remote),
    published_at: j.created_at ? new Date(j.created_at * 1000).toISOString() : null,
    raw: j
  }));
}

function stripHtml(input: string) {
  return input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 6000);
}
