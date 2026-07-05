'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function Navbar({ showConnection, connectionStatus }) {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link href="/projects" className="navbar-brand">
          ProjectHub
        </Link>
        <div className="navbar-right">
          {showConnection && (
            <span title={connectionStatus}>
              <span className={`connection-dot ${connectionStatus}`} />
            </span>
          )}
          {user && <span className="navbar-user">{user.name}</span>}
          <button className="btn btn-ghost" onClick={handleLogout} type="button">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
