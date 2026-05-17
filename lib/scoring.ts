import type { AppConfig, Job } from './types';

function haystack(job: Job): string {
  return `${job.title} ${job.company || ''} ${job.location || ''} ${job.description || ''}`.toLowerCase();
}

export function salaryPasses(job: Job, minSalary: number): boolean {
  if (!minSalary) return true;
  const max = job.salary_max || job.salary_min || 0;
  if (!max) return true; // unknown salary should not be killed unless you want strict mode later
  return max >= minSalary;
}

export function scoreJob(job: Job, config: AppConfig): Job | null {
  const text = haystack(job);
  const excluded = config.excluded_keywords.filter(k => k.trim() && text.includes(k.toLowerCase()));
  if (excluded.length) return null;
  const isManualSearchLink = ['indeed_manual', 'linkedin_manual', 'hellowork_manual'].includes(String(job.source));
  if (config.remote_only && !isManualSearchLink && !job.remote && !(job.location || '').toLowerCase().includes('remote')) return null;
  if (!salaryPasses(job, config.min_salary)) return null;

  const matched = config.keywords.filter(k => k.trim() && text.includes(k.toLowerCase()));
  let score = isManualSearchLink ? 55 : Math.min(90, matched.length * 15);
  if (job.remote) score += 10;
  if (job.salary_min || job.salary_max) score += 5;
  if (/typescript|react|node|express|full.?stack|javascript|postgres|docker/i.test(text)) score += 15;
  score = Math.max(0, Math.min(100, score));

  if (!isManualSearchLink && matched.length === 0 && score < 45) return null;
  return { ...job, score, matched_keywords: matched };
}

export function sortJobs(jobs: Job[]): Job[] {
  return jobs.sort((a, b) => (b.score || 0) - (a.score || 0));
}
