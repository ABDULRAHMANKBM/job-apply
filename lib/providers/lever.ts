import type { Job } from '../types';

export async function searchLeverBoards(query: string, companySlugs: string[]): Promise<Job[]> {
  const jobs: Job[] = [];
  for (const slug of companySlugs.filter(Boolean)) {
    const res = await fetch(`https://api.lever.co/v0/postings/${encodeURIComponent(slug)}?mode=json`, { next: { revalidate: 0 } });
    if (!res.ok) continue;
    const json = await res.json();
    jobs.push(...(json || []).filter((j: any) => matches(j, query)).map((j: any) => ({
      source: 'lever_boards',
      source_external_id: `${slug}:${j.id}`,
      title: j.text,
      company: slug,
      location: j.categories?.location || null,
      url: j.hostedUrl || j.applyUrl,
      description: stripHtml(`${j.description || ''} ${(j.lists || []).map((l: any) => `${l.text} ${(l.content || '').replace(/<[^>]+>/g, ' ')}`).join(' ')}`),
      salary_min: null,
      salary_max: null,
      currency: null,
      remote: /remote|anywhere/i.test(`${j.text} ${j.categories?.location} ${j.description || ''}`),
      published_at: j.createdAt ? new Date(j.createdAt).toISOString() : null,
      raw: j
    })));
  }
  return jobs;
}

function matches(j: any, query: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const haystack = `${j.text} ${j.categories?.location} ${j.description || ''}`.toLowerCase();
  return terms.length === 0 || terms.some(t => haystack.includes(t));
}
function stripHtml(input: string) { return input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 6000); }
