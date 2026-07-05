'use client';

import AuthForm from '@/components/auth/AuthForm';

export default function RegisterPage() {
  return (
    <div className="auth-shell">
      <aside className="auth-side">
        <h2>Built for teams that ship together.</h2>
        <p>Create projects, invite teammates, and run your workflow on a shared Kanban board.</p>
      </aside>
      <main className="auth-main">
        <AuthForm mode="register" />
      </main>
    </div>
  );
}
