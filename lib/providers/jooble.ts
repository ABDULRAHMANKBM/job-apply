import { env } from '../env';
import type { Job } from '../types';

export async function searchJooble(query: string, location: string): Promise<Job[]> {
  const key = env.joobleApiKey();
  if (!key) return [];
  const res = await fetch(`https://jooble.org/api/${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ keywords: query, location: location || 'remote' })
  });
  if (!res.ok) throw new Error(`Jooble failed: ${res.status}`);
  const json = await res.json();
  return (json.jobs || []).map((j: any) => ({
    source: 'jooble',
    source_external_id: j.id || j.link,
    title: j.title,
    company: j.company,
    location: j.location,
    url: j.link,
    description: j.snippet,
    salary_min: parseSalary(j.salary),
    salary_max: parseSalary(j.salary),
    currency: null,
    remote: /remote|anywhere|worldwide/i.test(`${j.title} ${j.location} ${j.snippet}`),
    published_at: j.updated || null,
    raw: j
  }));
}

function parseSalary(value?: string) {
  if (!value) return null;
  const nums = value.match(/\d[\d,.]*/g)?.map(v => Number(v.replace(/[, ]/g, ''))).filter(Boolean) || [];
  return nums.length ? Math.max(...nums) : null;
}
