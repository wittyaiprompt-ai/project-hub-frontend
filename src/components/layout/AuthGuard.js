'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Spinner from '@/components/ui/Spinner';

export default function AuthGuard({ children }) {
  const router = useRouter();
  const { token, loading } = useAuthStore();

  useEffect(() => {
    useAuthStore.getState().init();
  }, []);

  useEffect(() => {
    if (!loading && !token) {
      router.replace('/login');
    }
  }, [loading, token, router]);

  if (loading) {
    return (
      <div className="loading-screen">
        <Spinner large />
      </div>
    );
  }

  if (!token) return null;

  return children;
}
