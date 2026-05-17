import Link from 'next/link';
import type { Job } from '@/lib/types';

function formatDate(value?: string | null) {
  if (!value) return 'Unknown date';
  try { return new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(value)); }
  catch { return value; }
}

function shortText(value?: string | null, max = 220) {
  if (!value) return '';
  const clean = value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max)}...` : clean;
}

export default function JobCard({ job }: { job: Job }) {
  const detailsHref = job.id ? `/jobs/${job.id}` : job.url;

  return (
    <article className="job">
      <div className="job-head">
        <div>
          <h3 className="job-title">{job.title}</h3>
          <div className="muted">{job.company || 'Unknown company'} · {job.location || 'Unknown location'} · {job.source}</div>
          <div className="muted small">Published: {formatDate(job.published_at)} · Saved: {formatDate(job.created_at)}</div>
        </div>
        <div className="score">{job.score || 0}</div>
      </div>

      <div className="row">
        <span className={job.status === 'applied' ? 'badge green' : 'badge'}>{job.status || 'discovered'}</span>
        {job.remote && <span className="badge green">Remote</span>}
        {(job.salary_min || job.salary_max) && <span className="badge">{job.salary_min || '?'} - {job.salary_max || '?'} {job.currency || ''}</span>}
      </div>

      {job.matched_keywords?.length ? <p className="muted">Matched: {job.matched_keywords.join(', ')}</p> : null}
      {job.description ? <p className="muted">{shortText(job.description)}</p> : null}
      {job.proof_note ? <p className="notice">{job.proof_note}</p> : null}

      <div className="row">
        {job.id ? <Link className="btn secondary" href={detailsHref}>View details</Link> : null}
        <a className="btn" href={job.url} target="_blank" rel="noreferrer">Open provider</a>
        {job.proof_url ? <a className="btn secondary" href={job.proof_url} target="_blank" rel="noreferrer">Open proof</a> : null}
      </div>
    </article>
  );
}
