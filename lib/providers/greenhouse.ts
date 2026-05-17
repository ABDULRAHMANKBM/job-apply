import type { Job } from '../types';

export async function searchGreenhouseBoards(query: string, companySlugs: string[]): Promise<Job[]> {
  const jobs: Job[] = [];
  for (const slug of companySlugs.filter(Boolean)) {
    const res = await fetch(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(slug)}/jobs?content=true`, { next: { revalidate: 0 } });
    if (!res.ok) continue;
    const json = await res.json();
    jobs.push(...(json.jobs || []).filter((j: any) => matches(j, query)).map((j: any) => ({
      source: 'greenhouse_boards',
      source_external_id: `${slug}:${j.id}`,
      title: j.title,
      company: slug,
      location: j.location?.name || null,
      url: j.absolute_url,
      description: stripHtml(j.content || ''),
      salary_min: null,
      salary_max: null,
      currency: null,
      remote: /remote|anywhere/i.test(`${j.title} ${j.location?.name} ${j.content || ''}`),
      published_at: j.updated_at || null,
      raw: j
    })));
  }
  return jobs;
}

function matches(j: any, query: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const haystack = `${j.title} ${j.location?.name} ${j.content || ''}`.toLowerCase();
  return terms.length === 0 || terms.some(t => haystack.includes(t));
}
function stripHtml(input: string) { return input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 6000); }
