"use client";

import { useEffect, useState } from 'react';
import AuthBox, { useAdminToken } from '@/components/AuthBox';
import type { AppConfig } from '@/lib/types';
import { providerRegistry, providerDefaults } from '@/lib/providerRegistry';

const emptyConfig: AppConfig = {
  keywords: [], excluded_keywords: [], locations: [], min_salary: 0,
  auto_apply_enabled: false, telegram_enabled: true, remote_only: true, max_jobs_per_run: 25,
  allow_paid_providers: false,
  providers: providerDefaults,
  indeed_countries: ['fr', 'ae', 'qa'],
  adzuna_country: 'fr',
  greenhouse_company_slugs: [],
  lever_company_slugs: []
};

export default function ConfigPage() {
  const { token } = useAdminToken();
  const [config, setConfig] = useState<AppConfig>(emptyConfig);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { if (token) load(); }, [token]);

  async function load() {
    setError('');
    const res = await fetch('/api/config', { headers: { Authorization: `Bearer ${token}` } });
    const json = await res.json();
    if (!res.ok) { setError(json.error || 'Failed to load config'); return; }
    setConfig({ ...emptyConfig, ...json, providers: { ...providerDefaults, ...(json.providers || {}) } });
  }

  async function save() {
    setMessage(''); setError('');
    const res = await fetch('/api/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(config)
    });
    const json = await res.json();
    if (!res.ok) { setError(json.error || 'Failed to save config'); return; }
    setConfig({ ...emptyConfig, ...json, providers: { ...providerDefaults, ...(json.providers || {}) } });
    setMessage('Configuration saved. No redeploy needed.');
  }

  function arr(value: string) { return value.split(',').map(x => x.trim()).filter(Boolean); }

  return (
    <main className="container grid">
      <div className="card">
        <h1>Configuration</h1>
        <p className="muted">All values are stored in Supabase. Change providers, keywords, countries, and paid-source access without redeploying.</p>

        <div className="grid grid-2">
          <div className="field"><label>Keywords, comma-separated</label><textarea className="textarea" value={config.keywords.join(', ')} onChange={e => setConfig({ ...config, keywords: arr(e.target.value) })} /></div>
          <div className="field"><label>Excluded keywords, comma-separated</label><textarea className="textarea" value={config.excluded_keywords.join(', ')} onChange={e => setConfig({ ...config, excluded_keywords: arr(e.target.value) })} /></div>
          <div className="field"><label>Locations, comma-separated</label><input className="input" value={config.locations.join(', ')} onChange={e => setConfig({ ...config, locations: arr(e.target.value) })} /></div>
          <div className="field"><label>Minimum salary</label><input className="input" type="number" value={config.min_salary} onChange={e => setConfig({ ...config, min_salary: Number(e.target.value) })} /></div>
          <div className="field"><label>Max jobs per run</label><input className="input" type="number" min="1" max="100" value={config.max_jobs_per_run} onChange={e => setConfig({ ...config, max_jobs_per_run: Number(e.target.value) })} /></div>
          <div className="field"><label>Adzuna country code</label><input className="input" value={config.adzuna_country} onChange={e => setConfig({ ...config, adzuna_country: e.target.value.trim().toLowerCase() })} placeholder="fr, gb, us..." /></div>
        </div>

        <h2>Country/company targeting</h2>
        <div className="grid grid-2">
          <div className="field"><label>Indeed countries</label><input className="input" value={config.indeed_countries.join(', ')} onChange={e => setConfig({ ...config, indeed_countries: arr(e.target.value).map(x => x.toLowerCase()) })} placeholder="fr, ae, qa, sa, de, gb, us" /></div>
          <div className="field"><label>Greenhouse company slugs</label><input className="input" value={config.greenhouse_company_slugs.join(', ')} onChange={e => setConfig({ ...config, greenhouse_company_slugs: arr(e.target.value) })} placeholder="stripe, notion, airbnb" /></div>
          <div className="field"><label>Lever company slugs</label><input className="input" value={config.lever_company_slugs.join(', ')} onChange={e => setConfig({ ...config, lever_company_slugs: arr(e.target.value) })} placeholder="posthog, vercel" /></div>
        </div>

        <h2>Modes</h2>
        <div className="grid grid-2">
          <label className="card row"><input type="checkbox" checked={config.telegram_enabled} onChange={e => setConfig({ ...config, telegram_enabled: e.target.checked })} /> Telegram enabled</label>
          <label className="card row"><input type="checkbox" checked={config.remote_only} onChange={e => setConfig({ ...config, remote_only: e.target.checked })} /> Remote only</label>
          <label className="card row"><input type="checkbox" checked={config.auto_apply_enabled} onChange={e => setConfig({ ...config, auto_apply_enabled: e.target.checked })} /> Auto-apply provider mode</label>
          <label className="card row"><input type="checkbox" checked={config.allow_paid_providers} onChange={e => setConfig({ ...config, allow_paid_providers: e.target.checked })} /> Allow paid providers to fetch</label>
        </div>
        <div className="notice" style={{ marginTop: 14 }}>Paid providers are skipped unless “Allow paid providers to fetch” is enabled. Auto-apply never fills random websites; it only calls your configured provider/webhook.</div>

        <h2>Providers</h2>
        <div className="grid grid-2">
          {providerRegistry.map((provider) => {
            const enabled = Boolean(config.providers[provider.name]);
            const blockedPaid = provider.paid && !config.allow_paid_providers;
            return (
              <label key={provider.name} className="card" style={{ opacity: blockedPaid ? 0.65 : 1 }}>
                <span className="row"><input type="checkbox" checked={enabled} onChange={e => setConfig({ ...config, providers: { ...config.providers, [provider.name]: e.target.checked } })} /> <b>{provider.label}</b></span>
                <span className="muted">{provider.mode} · {provider.paid ? 'paid/limited' : 'free'} · {provider.needs_key ? 'needs key' : 'no key'}</span>
                <p className="muted">{provider.note}</p>
              </label>
            );
          })}
        </div>
        <div className="row" style={{ marginTop: 16 }}><button className="btn" onClick={save} disabled={!token}>Save config</button><button className="btn secondary" onClick={load} disabled={!token}>Reload</button></div>
      </div>
      <AuthBox />
      {message && <div className="card"><span className="badge green">{message}</span></div>}
      {error && <div className="notice">{error}</div>}
    </main>
  );
}
