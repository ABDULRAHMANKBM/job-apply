import { getConfig } from './config';
import { supabaseAdmin } from './supabase/server';
import { searchProviders } from './providers';
import { scoreJob, sortJobs } from './scoring';
import { sendTelegram, jobMessage } from './telegram';
import { tryAutoApply } from './apply';
import type { Job, SearchInput, SearchResult } from './types';

export type JobListOptions = {
  limit?: number;
  q?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: 'created_desc' | 'created_asc' | 'published_desc' | 'published_asc' | 'score_desc' | 'score_asc';
};

function isDuplicateError(error: any) {
  const message = String(error?.message || '').toLowerCase();
  return error?.code === '23505' || message.includes('duplicate');
}

async function findExistingJob(job: Job): Promise<Job | null> {
  const db = supabaseAdmin();

  if (job.source_external_id) {
    const { data } = await db
      .from('jobs')
      .select('*')
      .eq('source', job.source)
      .eq('source_external_id', job.source_external_id)
      .maybeSingle();
    if (data) return data as Job;
  }

  const { data } = await db
    .from('jobs')
    .select('*')
    .eq('url', job.url)
    .maybeSingle();

  return (data as Job | null) || null;
}

export async function runJobDiscovery(input: SearchInput = {}): Promise<SearchResult & { errors: string[] }> {
  const config = await getConfig();
  const db = supabaseAdmin();
  const query = input.query || config.keywords.join(' ');
  const location = input.location || config.locations[0] || 'remote';

  const { jobs: rawJobs, errors } = await searchProviders(query, location, config);
  const scored = sortJobs(rawJobs.map(job => scoreJob(job, config)).filter(Boolean) as Job[])
    .slice(0, config.max_jobs_per_run);

  let inserted = 0;
  let duplicates = 0;
  let notified = 0;
  let applied = 0;
  const returnedJobs: Job[] = [];
  const seenReturned = new Set<string>();

  function pushReturned(job: Job) {
    const key = job.id || `${job.source}:${job.source_external_id || job.url}`;
    if (seenReturned.has(key)) return;
    seenReturned.add(key);
    returnedJobs.push(job);
  }

  for (const job of scored) {
    const { data, error } = await db.from('jobs').insert({
      ...job,
      status: 'discovered'
    }).select('*').single();

    if (error) {
      if (isDuplicateError(error)) {
        duplicates++;
        const existing = await findExistingJob(job);
        if (existing) pushReturned(existing);
        continue;
      }
      errors.push(error.message);
      continue;
    }

    inserted++;
    let saved = data as Job;

    if (config.auto_apply_enabled) {
      const result = await tryAutoApply(saved);
      const status = result.applied ? 'applied' : 'ready_to_apply';
      const { data: updated } = await db.from('jobs').update({
        status,
        proof_url: result.proof_url || null,
        proof_note: result.proof_note || null
      }).eq('id', saved.id).select('*').single();
      saved = updated as Job;
      await db.from('application_events').insert({
        job_id: saved.id,
        event_type: status,
        proof_url: saved.proof_url,
        note: saved.proof_note
      });
      if (result.applied) applied++;
    } else {
      const { data: updated } = await db.from('jobs').update({ status: 'notified' }).eq('id', saved.id).select('*').single();
      saved = updated as Job;
    }

    if (config.telegram_enabled && input.notify !== false) {
      await sendTelegram(jobMessage(saved, saved.status === 'applied' ? 'applied' : 'manual'));
      notified++;
    }

    pushReturned(saved);
  }

  return { inserted, duplicates, notified, applied, jobs: returnedJobs, errors };
}

export async function listJobs(options: number | JobListOptions = 30) {
  const db = supabaseAdmin();
  const opts: JobListOptions = typeof options === 'number' ? { limit: options } : options;
  const limit = Math.min(Math.max(Number(opts.limit || 50), 1), 200);
  const sort = opts.sort || 'created_desc';

  let query = db.from('jobs').select('*');

  if (opts.q?.trim()) {
    const q = opts.q.trim().replace(/[%_]/g, '');
    query = query.or(`title.ilike.%${q}%,company.ilike.%${q}%,source.ilike.%${q}%,location.ilike.%${q}%`);
  }

  if (opts.dateFrom) query = query.gte('published_at', opts.dateFrom);
  if (opts.dateTo) query = query.lte('published_at', opts.dateTo);

  if (sort === 'published_desc') query = query.order('published_at', { ascending: false, nullsFirst: false });
  else if (sort === 'published_asc') query = query.order('published_at', { ascending: true, nullsFirst: false });
  else if (sort === 'score_desc') query = query.order('score', { ascending: false, nullsFirst: false });
  else if (sort === 'score_asc') query = query.order('score', { ascending: true, nullsFirst: false });
  else if (sort === 'created_asc') query = query.order('created_at', { ascending: true });
  else query = query.order('created_at', { ascending: false });

  const { data, error } = await query.limit(limit);
  if (error) throw error;
  return data || [];
}

export async function getJobById(id: string) {
  const db = supabaseAdmin();
  const { data, error } = await db.from('jobs').select('*').eq('id', id).single();
  if (error) throw error;
  return data as Job;
}
