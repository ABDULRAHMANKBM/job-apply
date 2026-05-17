import type { Job } from '../types';

export async function searchRemotive(query: string): Promise<Job[]> {
  const url = new URL('https://remotive.com/api/remote-jobs');
  if (query) url.searchParams.set('search', query);
  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`Remotive failed: ${res.status}`);
  const json = await res.json();
  return (json.jobs || []).map((j: any) => ({
    source: 'remotive',
    source_external_id: String(j.id),
    title: j.title,
    company: j.company_name,
    location: j.candidate_required_location || 'Remote',
    url: j.url,
    description: stripHtml(j.description || ''),
    salary_min: null,
    salary_max: null,
    currency: null,
    remote: true,
    published_at: j.publication_date || null,
    raw: j
  }));
}

function stripHtml(input: string) {
  return input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 6000);
}
