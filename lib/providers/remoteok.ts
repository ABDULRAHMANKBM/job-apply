import type { Job } from '../types';

export async function searchRemoteOk(query: string): Promise<Job[]> {
  const res = await fetch('https://remoteok.com/api', {
    headers: { 'User-Agent': 'JobPilotAI/1.0 (+https://vercel.app)' },
    next: { revalidate: 0 }
  });
  if (!res.ok) throw new Error(`RemoteOK failed: ${res.status}`);
  const json = await res.json();
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return (json || []).filter((j: any) => j && j.id && j.position).filter((j: any) => {
    const haystack = `${j.position} ${j.company} ${(j.tags || []).join(' ')} ${j.description || ''}`.toLowerCase();
    return terms.length === 0 || terms.some(t => haystack.includes(t));
  }).map((j: any) => ({
    source: 'remoteok',
    source_external_id: String(j.id),
    title: j.position,
    company: j.company,
    location: j.location || 'Remote',
    url: j.url || `https://remoteok.com/remote-jobs/${j.id}`,
    description: stripHtml(`${(j.tags || []).join(', ')} ${j.description || ''}`),
    salary_min: j.salary_min || null,
    salary_max: j.salary_max || null,
    currency: j.salary_min || j.salary_max ? 'USD' : null,
    remote: true,
    published_at: j.date || null,
    raw: j
  }));
}

function stripHtml(input: string) {
  return input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 6000);
}
