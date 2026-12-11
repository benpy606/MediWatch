'use client';

import { useState } from 'react';
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';

interface CaregiverLoginProps {
  onBack: () => void;
  onAuthenticated: () => void;
}

export function CaregiverLogin({
  onBack,
  onAuthenticated,
}: CaregiverLoginProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setError('Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          setError(signInError.message);
        } else {
          onAuthenticated();
        }
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) {
          setError(signUpError.message);
        } else if (data.session) {
          onAuthenticated();
        } else {
          setInfo('Check your email to confirm your account, then sign in.');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 py-12 text-[var(--text-87)]">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-6 shadow-sm sm:p-8">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[var(--text-60)] hover:text-[var(--text-87)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>

        <div className="mb-6 flex items-center gap-3">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--jeans-subtle)] text-[var(--jeans-ink)]"
            aria-hidden="true"
          >
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              {mode === 'login' ? 'Caretaker Sign In' : 'Create Caretaker Account'}
            </h1>
            <p className="text-xs text-[var(--text-60)]">
              Sign in once to stay connected
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="caregiver-email"
              className="mb-1.5 block text-xs font-medium text-[var(--text-60)]"
            >
              Email
            </label>
            <input
              id="caregiver-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="caregiver@example.com"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'login-error' : undefined}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-sunken)] px-3.5 py-2.5 text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
            />
          </div>

          <div>
            <label
              htmlFor="caregiver-password"
              className="mb-1.5 block text-xs font-medium text-[var(--text-60)]"
            >
              Password
            </label>
            <input
              id="caregiver-password"
              name="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'login-error' : undefined}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-sunken)] px-3.5 py-2.5 text-sm text-[var(--text-87)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ink)]"
            />
          </div>

          {error && (
            <p id="login-error" role="alert" className="text-xs font-semibold text-[var(--error-ink)]">
              {error}
            </p>
          )}
          {info && (
            <p role="status" className="text-xs font-semibold text-[var(--success-ink)]">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-semibold text-[var(--primary-on-solid)] transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-[var(--text-60)]">
          {mode === 'login' ? (
            <>
              New caretaker?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                  setInfo(null);
                }}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg px-2 font-semibold text-[var(--primary-ink)] hover:underline"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setInfo(null);
                }}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg px-2 font-semibold text-[var(--primary-ink)] hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
