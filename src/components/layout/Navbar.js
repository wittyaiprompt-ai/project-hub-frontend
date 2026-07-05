'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '@/store/authSlice';

export default function Navbar({ showConnection, connectionStatus }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const handleLogout = () => {
    dispatch(logout());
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
