"use client";

import { useEffect, useMemo, useState } from 'react';
import AuthBox, { useAdminToken } from '@/components/AuthBox';
import JobCard from '@/components/JobCard';
import type { Job } from '@/lib/types';

type SortValue = 'published_desc' | 'published_asc' | 'created_desc' | 'created_asc' | 'score_desc' | 'score_asc';

export default function SearchPage() {
  const { token } = useAdminToken();
  const [query, setQuery] = useState('react typescript node remote');
  const [location, setLocation] = useState('remote');
  const [notify, setNotify] = useState(true);
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [jobs, setJobs] = useState<Job[]>([]);

  const [nameSearch, setNameSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sort, setSort] = useState<SortValue>('published_desc');

  const qs = useMemo(() => {
    const params = new URLSearchParams({ limit: '150', sort });
    if (nameSearch.trim()) params.set('q', nameSearch.trim());
    if (dateFrom) params.set('dateFrom', `${dateFrom}T00:00:00.000Z`);
    if (dateTo) params.set('dateTo', `${dateTo}T23:59:59.999Z`);
    return params.toString();
  }, [nameSearch, dateFrom, dateTo, sort]);

  async function loadJobs() {
    if (!token) return;
    setListLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/jobs?${qs}`, { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load jobs');
      setJobs(json);
    } catch (e: any) { setError(e.message); }
    finally { setListLoading(false); }
  }

  useEffect(() => { loadJobs(); }, [token, qs]);

  async function runSearch() {
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ query, location, notify })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Search failed');
      setResult(json);
      await loadJobs();
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  return (
    <main className="container grid">
      <div className="card">
        <h1>Manual job search</h1>
        <p className="muted">Search live providers now. New jobs are saved, duplicates are detected, and both old saved jobs plus new live results are shown below.</p>
        <div className="grid grid-2">
          <div className="field"><label>Keywords</label><input className="input" value={query} onChange={e => setQuery(e.target.value)} /></div>
          <div className="field"><label>Location</label><input className="input" value={location} onChange={e => setLocation(e.target.value)} /></div>
        </div>
        <div className="row" style={{ marginTop: 14 }}>
          <label className="row"><input type="checkbox" checked={notify} onChange={e => setNotify(e.target.checked)} /> Send Telegram notifications</label>
          <button className="btn" onClick={runSearch} disabled={loading || !token}>{loading ? 'Searching...' : 'Search jobs'}</button>
        </div>
      </div>

      <AuthBox />

      <div className="card">
        <div className="job-head">
          <div>
            <h2>Jobs list</h2>
            <p className="muted">This list comes from your database. After a live search, duplicate matches are still shown here from the saved DB copy.</p>
          </div>
          <button className="btn secondary" onClick={loadJobs} disabled={listLoading || !token}>{listLoading ? 'Refreshing...' : 'Refresh'}</button>
        </div>
        <div className="grid grid-4 filters">
          <div className="field"><label>Search by title/company</label><input className="input" value={nameSearch} onChange={e => setNameSearch(e.target.value)} placeholder="React, company, source..." /></div>
          <div className="field"><label>Published from</label><input className="input" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} /></div>
          <div className="field"><label>Published to</label><input className="input" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} /></div>
          <div className="field"><label>Order</label><select className="input" value={sort} onChange={e => setSort(e.target.value as SortValue)}>
            <option value="published_desc">Publish date: newest first</option>
            <option value="published_asc">Publish date: oldest first</option>
            <option value="created_desc">Saved date: newest first</option>
            <option value="created_asc">Saved date: oldest first</option>
            <option value="score_desc">Score: high to low</option>
            <option value="score_asc">Score: low to high</option>
          </select></div>
        </div>
      </div>

      {error && <div className="notice">{error}</div>}
      {result && <div className="card"><b>Search result:</b> inserted {result.inserted}, duplicates {result.duplicates}, notified {result.notified}, applied {result.applied}. Showing {jobs.length} saved jobs below. {result.errors?.length ? `Errors: ${result.errors.join(', ')}` : ''}</div>}

      <section className="grid">
        {jobs.length ? jobs.map((job: Job) => <JobCard key={job.id || job.url} job={job} />) : <div className="card muted">No jobs found for the current filters. Run a search or clear filters.</div>}
      </section>
    </main>
  );
}
