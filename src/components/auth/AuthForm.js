'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Input from '@/components/ui/Input';
import PasswordInput from '@/components/ui/PasswordInput';
import Button from '@/components/ui/Button';
import { useDispatch } from 'react-redux';
import { loginUser, registerUser } from '@/store/authSlice';
import { ApiError } from '@/lib/api';
import { notify } from '@/lib/notify';
import { sanitizeName, validators } from '@/lib/validation';

export default function AuthForm({ mode = 'login' }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const isLogin = mode === 'login';

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let next = value;

    if (name === 'name') {
      next = sanitizeName(value);
    }

    if (name === 'email') {
      next = value.trimStart();
    }

    setForm((prev) => ({ ...prev, [name]: next }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateField = (field, value) => {
    if (field === 'name') return validators.name(value);
    if (field === 'email') return validators.email(value);
    if (field === 'password') return validators.password(value);
    return '';
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const msg = validateField(name, value);
    if (msg) setErrors((prev) => ({ ...prev, [name]: msg }));
  };

  const validate = () => {
    const next = {};
    if (!isLogin) next.name = validators.name(form.name);
    next.email = validators.email(form.email);
    next.password = validators.password(form.password);

    Object.keys(next).forEach((key) => {
      if (!next[key]) delete next[key];
    });

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    try {
      const payload = {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      };

      if (isLogin) {
        await dispatch(loginUser(payload)).unwrap();
        notify.success('Signed in');
      } else {
        await dispatch(registerUser({ ...payload, name: form.name.trim() })).unwrap();
        notify.success('Account created');
      }
      router.push('/projects');
    } catch (err) {
      notify.error(err instanceof ApiError ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-brand">ProjectHub</div>
      <h1>{isLogin ? 'Sign in' : 'Create your account'}</h1>
      <p className="subtitle">
        {isLogin
          ? 'Pick up where you left off with your team.'
          : 'Join your team workspace in under a minute.'}
      </p>

      <form onSubmit={handleSubmit} noValidate>
        {!isLogin && (
          <Input
            id="name"
            name="name"
            label="Full name"
            value={form.name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.name}
            placeholder="Vivek Singh"
            autoComplete="name"
          />
        )}
        <Input
          id="email"
          name="email"
          label="Work email"
          type="email"
          value={form.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.email}
          placeholder="you@company.com"
          autoComplete="email"
        />
        <PasswordInput
          id="password"
          name="password"
          label="Password"
          value={form.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
          placeholder="At least 6 characters"
          autoComplete={isLogin ? 'current-password' : 'new-password'}
        />
        <Button type="submit" loading={loading} className="btn-primary auth-submit">
          {isLogin ? 'Sign in' : 'Get started'}
        </Button>
      </form>

      <p className="auth-switch">
        {isLogin ? (
          <>
            New here? <Link href="/register">Create an account</Link>
          </>
        ) : (
          <>
            Have an account? <Link href="/login">Sign in</Link>
          </>
        )}
      </p>
    </div>
  );
}
