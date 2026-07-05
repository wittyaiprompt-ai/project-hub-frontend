'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { initFromStorage } from '@/store/authSlice';
import Spinner from '@/components/ui/Spinner';

export default function AuthGuard({ children }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const { token, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(initFromStorage());
  }, [dispatch]);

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
