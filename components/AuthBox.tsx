"use client";

import { useEffect, useState } from 'react';

export function useAdminToken() {
  const [token, setTokenState] = useState('');
  useEffect(() => setTokenState(localStorage.getItem('jobpilot_admin_token') || ''), []);
  function setToken(value: string) {
    localStorage.setItem('jobpilot_admin_token', value);
    setTokenState(value);
  }
  return { token, setToken };
}

export default function AuthBox() {
  const { token, setToken } = useAdminToken();
  return (
    <div className="card">
      <div className="field">
        <label>Admin Token</label>
        <input className="input" type="password" value={token} onChange={e => setToken(e.target.value)} placeholder="Paste ADMIN_TOKEN here" />
      </div>
      <p className="muted">Saved only in your browser localStorage. It is used to call protected API routes.</p>
    </div>
  );
}
