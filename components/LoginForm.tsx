"use client";

import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useState } from 'react';

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Login failed');
      const next = searchParams.get('next') || '/';
      router.replace(next);
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="grid" onSubmit={submit}>
      <div className="field">
        <label>Email</label>
        <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" required />
      </div>
      <div className="field">
        <label>Password</label>
        <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required />
      </div>
      {error ? <div className="notice">{error}</div> : null}
      <button className="btn" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
    </form>
  );
}
