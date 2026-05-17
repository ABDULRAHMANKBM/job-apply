import type { Job } from '../types';

export async function searchTheMuse(query: string, location: string): Promise<Job[]> {
  const url = new URL('https://www.themuse.com/api/public/jobs');
  url.searchParams.set('page', '1');
  url.searchParams.set('descending', 'true');
  if (query) url.searchParams.set('keyword', query);
  if (location && !/remote/i.test(location)) url.searchParams.set('location', location);
  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`The Muse failed: ${res.status}`);
  const json = await res.json();
  return (json.results || []).map((j: any) => ({
    source: 'themuse',
    source_external_id: String(j.id),
    title: j.name,
    company: j.company?.name,
    location: (j.locations || []).map((x: any) => x.name).join(', ') || null,
    url: j.refs?.landing_page,
    description: stripHtml(j.contents || ''),
    salary_min: null,
    salary_max: null,
    currency: null,
    remote: /remote|anywhere|work from home/i.test(`${j.name} ${(j.locations || []).map((x: any) => x.name).join(' ')} ${j.contents || ''}`),
    published_at: j.publication_date || null,
    raw: j
  }));
}

function stripHtml(input: string) {
  return input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 6000);
}
