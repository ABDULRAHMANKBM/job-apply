import { listJobs } from '@/lib/jobs';
import AuthBox from '@/components/AuthBox';
import JobCard from '@/components/JobCard';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let jobs: any[] = [];
  let error = '';
  try { jobs = await listJobs(12); } catch (e: any) { error = e.message; }
  const applied = jobs.filter(j => j.status === 'applied').length;
  const notified = jobs.filter(j => j.status === 'notified').length;

  return (
    <main className="container grid">
      <section className="hero">
        <div className="card">
          <span className="badge">Free-hostable job automation assistant</span>
          <h1 className="hero-title">Find better jobs, avoid duplicates, and get Telegram alerts.</h1>
          <p className="muted">JobPilot searches official/free job APIs, scores jobs against your profile, stores every match, and notifies you. Manual mode is the default. Auto-apply is provider-based only.</p>
          <div className="row">
            <a href="/search" className="btn">Search jobs</a>
            <a href="/config" className="btn secondary">Edit config</a>
          </div>
        </div>
        <div className="grid">
          <div className="card"><div className="stat">{jobs.length}</div><div className="muted">Recent saved jobs</div></div>
          <div className="grid grid-2">
            <div className="card"><div className="stat">{notified}</div><div className="muted">Sent for manual apply</div></div>
            <div className="card"><div className="stat">{applied}</div><div className="muted">Applied by provider</div></div>
          </div>
        </div>
      </section>
      <AuthBox />
      {error ? <div className="notice">Database not ready yet: {error}. Run supabase/schema.sql first.</div> : null}
      <section className="grid">
        <h2>Latest jobs</h2>
        {jobs.length ? jobs.map(job => <JobCard key={job.id} job={job} />) : <div className="card muted">No jobs saved yet. Go to Search and run your first search.</div>}
      </section>
    </main>
  );
}
