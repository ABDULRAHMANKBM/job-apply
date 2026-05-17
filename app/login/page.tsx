import { Suspense } from 'react';
import LoginForm from '@/components/LoginForm';

export default function LoginPage() {
  return (
    <main className="login-shell">
      <section className="login-card">
        <span className="badge">Admin only</span>
        <h1>Login to JobPilot AI</h1>
        <p className="muted">Enter the admin account to access search, jobs, details, and configuration.</p>
        <Suspense fallback={<div className="muted">Loading login form...</div>}>
          <LoginForm />
        </Suspense>
      </section>
    </main>
  );
}
