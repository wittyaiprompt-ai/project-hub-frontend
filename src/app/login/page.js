'use client';

import AuthForm from '@/components/auth/AuthForm';

export default function LoginPage() {
  return (
    <div className="auth-shell">
      <aside className="auth-side">
        <h2>Keep the whole team on the same board.</h2>
        <p>Move tasks, track progress, and see updates the moment they happen — no refresh needed.</p>
      </aside>
      
      <main className="auth-main">
        <AuthForm mode="login" />
      </main>
    </div>
  );
}
