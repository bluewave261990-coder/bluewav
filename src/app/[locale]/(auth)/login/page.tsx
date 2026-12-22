'use client';

import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter, Link } from '@/i18n/routing';
import { BlueWavesLogo } from '@/components/brand/BlueWavesLogo';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { AlertCircle, Lock, Mail, ShieldCheck } from 'lucide-react';
import { DEFAULT_ADMIN_EMAIL } from '@/lib/auth/admin-config';

const ERROR_MESSAGES: Record<string, string> = {
  unauthorized_email: `Access denied. Admin Panel login is restricted to ${DEFAULT_ADMIN_EMAIL} (or authorized staff accounts).`,
  oauth_not_configured:
    'Google Sign-In needs Supabase URL & keys configured plus Google Provider enabled in your Supabase Auth Dashboard.',
  oauth_failed: 'Google sign-in could not be completed. Please try again.',
  missing_code: 'Missing authorization code from Google sign-in.',
};

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryError = searchParams.get('error');
  const nextPath = searchParams.get('next') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState(queryError ? ERROR_MESSAGES[queryError] || '' : '');

  async function handleGoogleLogin() {
    setGoogleLoading(true);
    setError('');
    try {
      const supabase = createSupabaseBrowserClient();
      const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: callbackUrl,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      if (oauthErr) {
        setError(oauthErr.message);
      }
    } catch {
      setError(ERROR_MESSAGES.oauth_not_configured);
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authErr) {
        setError(authErr.message);
        return;
      }

      router.push(nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/admin');
      router.refresh();
    } catch {
      setError(
        'Authentication backend is not connected yet. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your environment settings.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bw-glow flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <BlueWavesLogo className="mb-8" />

      <div className="bw-card w-full max-w-md rounded-3xl p-8">
        <h1 className="font-display text-2xl font-bold text-white">Sign In with Gmail</h1>
        <p className="mt-1.5 text-sm text-bw-muted">
          Sign in with any Gmail account. Admins &amp; staff open the Admin Panel automatically; students and visitors open their portal or website.
        </p>

        {/* Primary Google / Gmail Login Button */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleLoading}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#080D18] shadow-lg transition hover:bg-bw-cyan disabled:opacity-60"
        >
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          {googleLoading ? 'Connecting to Google...' : 'Continue with Google (Gmail)'}
        </button>

        <div className="mt-3 flex items-center gap-2 rounded-xl border border-bw-cyan/20 bg-bw-primary/10 px-3 py-2 text-[11px] text-bw-cyan">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Admins &amp; authorized staff are redirected straight to the Admin Panel.</span>
        </div>

        <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-wider text-bw-muted/70">
          <span className="h-px flex-1 bg-white/10" />
          <span>or email &amp; password</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-bw-muted">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bw-muted" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={DEFAULT_ADMIN_EMAIL}
                autoComplete="email"
                className="w-full rounded-xl border border-white/15 bg-bw-midnight pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-bw-muted/40 focus:border-bw-cyan focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-xs font-medium text-bw-muted">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bw-muted" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full rounded-xl border border-white/15 bg-bw-midnight pl-10 pr-4 py-2.5 text-sm text-white focus:border-bw-cyan focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-bw-primary py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(0,102,255,0.4)] transition hover:bg-bw-cyan hover:text-bw-midnight disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between text-xs text-bw-muted">
          <Link href="/" className="hover:text-bw-cyan">← Back to Website</Link>
          <Link href="/admission" className="hover:text-bw-cyan">New Student? Apply</Link>
        </div>
      </div>
    </main>
  );
}
