'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { login } from '@/lib/auth';
import Logo from '@/components/branding/Logo';
import BrandName from '@/components/branding/BrandName';
import { siteConfig } from '@/config/site';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const registered = searchParams.get('registered') === 'true';
  const redirectParam = searchParams.get('redirect');
  const safeRedirect =
    redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')
      ? redirectParam
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      const roleDefault =
        user.role === 'admin'
          ? '/admin'
          : user.role === 'staff'
            ? '/dashboard'
            : '/restaurants';
      router.push(safeRedirect || roleDefault);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Invalid email or password'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center bg-page px-4 py-14 sm:py-20">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-xl">
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex items-center gap-2.5">
              <Logo size="md" />
              <BrandName size="md" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-text-primary">
              Welcome Back
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              Sign in to your {siteConfig.name} account
            </p>
          </div>

          {registered && (
            <div className="mb-6 rounded-lg border border-success/40 bg-success-soft px-4 py-3 text-sm text-success">
              Account created successfully. Please sign in to continue.
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-lg border border-error bg-error-soft/30 px-4 py-3 text-sm text-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm text-text-secondary">
                Email
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-border bg-surface-muted py-2.5 pl-10 pr-3 text-text-primary placeholder-text-muted focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm text-text-secondary">
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-border bg-surface-muted py-2.5 pl-10 pr-10 text-text-primary placeholder-text-muted focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary"
                >
                  {showPassword ? (
                    <FiEyeOff className="h-4 w-4" />
                  ) : (
                    <FiEye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-brand py-2.5 font-semibold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-text-secondary">
            Don&apos;t have an account?{' '}
            <Link
              href="/register"
              className="font-medium text-brand-secondary hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center bg-page px-4 py-20 text-text-muted">
          Loading sign in...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
