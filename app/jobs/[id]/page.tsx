import Link from 'next/link';
import { getJobById } from '@/lib/jobs';

export const dynamic = 'force-dynamic';

function formatDate(value?: string | null) {
  if (!value) return 'Unknown';
  try { return new Intl.DateTimeFormat('en', { dateStyle: 'full', timeStyle: 'short' }).format(new Date(value)); }
  catch { return value; }
}

function stripHtml(value?: string | null) {
  if (!value) return 'No description saved for this job.';
  return value.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, ' ').replace(/\n\s+/g, '\n').replace(/[ \t]+/g, ' ').trim();
}

export default async function JobDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await getJobById(id);

  return (
    <main className="container grid">
      <div className="row">
        <Link href="/search" className="btn secondary">← Back to jobs</Link>
        <a className="btn" href={job.url} target="_blank" rel="noreferrer">Open provider</a>
        {job.proof_url ? <a className="btn secondary" href={job.proof_url} target="_blank" rel="noreferrer">Open proof</a> : null}
      </div>

      <section className="card">
        <div className="job-head">
          <div>
            <span className="badge">{job.source}</span>
            <h1 className="detail-title">{job.title}</h1>
            <p className="muted">{job.company || 'Unknown company'} · {job.location || 'Unknown location'}</p>
          </div>
          <div className="score">{job.score || 0}</div>
        </div>
        <div className="row" style={{ marginTop: 14 }}>
          <span className={job.status === 'applied' ? 'badge green' : 'badge'}>{job.status || 'discovered'}</span>
          {job.remote ? <span className="badge green">Remote</span> : null}
          {(job.salary_min || job.salary_max) ? <span className="badge">{job.salary_min || '?'} - {job.salary_max || '?'} {job.currency || ''}</span> : null}
        </div>
      </section>

      <section className="grid grid-2">
        <div className="card">
          <h2>Job metadata</h2>
          <dl className="meta-list">
            <dt>Published</dt><dd>{formatDate(job.published_at)}</dd>
            <dt>Saved</dt><dd>{formatDate(job.created_at)}</dd>
            <dt>Provider</dt><dd>{job.source}</dd>
            <dt>External ID</dt><dd>{job.source_external_id || 'Not provided'}</dd>
          </dl>
        </div>
        <div className="card">
          <h2>Match</h2>
          {job.matched_keywords?.length ? <p className="muted">{job.matched_keywords.join(', ')}</p> : <p className="muted">No matched keywords saved.</p>}
          {job.proof_note ? <p className="notice">{job.proof_note}</p> : null}
        </div>
      </section>

      <section className="card">
        <h2>Description</h2>
        <pre className="description-box">{stripHtml(job.description)}</pre>
      </section>
    </main>
  );
}
