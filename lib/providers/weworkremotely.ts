import type { Job } from '../types';

export async function searchWeWorkRemotely(query: string): Promise<Job[]> {
  const res = await fetch('https://weworkremotely.com/remote-jobs.rss', { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`WeWorkRemotely RSS failed: ${res.status}`);
  const xml = await res.text();
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => parseItem(m[1])).filter((j): j is Job => Boolean(j)).filter(job => {
    const haystack = `${job.title} ${job.company} ${job.description}`.toLowerCase();
    return terms.length === 0 || terms.some(t => haystack.includes(t));
  });
}

function parseItem(item: string): Job | null {
  const titleRaw = get(item, 'title');
  const url = get(item, 'link');
  if (!titleRaw || !url) return null;
  const [company, ...rest] = titleRaw.split(':');
  const title = rest.join(':').trim() || titleRaw;
  return {
    source: 'weworkremotely',
    source_external_id: url,
    title: decode(title),
    company: rest.length ? decode(company.trim()) : null,
    location: 'Remote',
    url,
    description: stripHtml(decode(get(item, 'description') || '')),
    salary_min: null,
    salary_max: null,
    currency: null,
    remote: true,
    published_at: get(item, 'pubDate') ? new Date(get(item, 'pubDate')!).toISOString() : null,
    raw: { titleRaw, url }
  };
}

function get(input: string, tag: string) {
  const m = input.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, '').trim();
}
function decode(input: string) { return input.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&quot;/g, '"'); }
function stripHtml(input: string) { return input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 6000); }
