import { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store';
import { supabaseAuth } from '@/services/authService';
import { auditLog } from '@/services/auditService';
import { track } from '@/lib/analytics';
import { Button } from '@/components/ui';

type AuthTab = 'password' | 'otp' | 'reset';

export function LoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuthStore();
  const [tab, setTab] = useState<AuthTab>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    const sub = supabaseAuth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        const user = {
          id: session.user.id,
          email: session.user.email ?? '',
          name: session.user.user_metadata?.full_name ?? session.user.email?.split('@')[0] ?? 'Admin',
          role: session.user.user_metadata?.role ?? session.user.app_metadata?.role ?? 'admin',
        };
        login(session.access_token, user);
        auditLog.login();
        track({ event: 'dashboard_login', props: { method: 'google' } });
        navigate('/dashboard', { replace: true });
      }
    });
    return () => sub.unsubscribe();
  }, []);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) { setError('Please enter your credentials.'); return; }
    setError(''); setLoading(true);
    const res = await supabaseAuth.signInWithPassword(email, password);
    setLoading(false);
    if (res.success && res.data) {
      login(res.data.token, res.data.user);
      auditLog.login();
      track({ event: 'dashboard_login', props: { method: 'password' } });
      navigate('/dashboard', { replace: true });
    } else {
      auditLog.loginFailed(email);
      setError(res.error || 'Invalid credentials. Please try again.');
    }
  }

  async function handleSendOTP(e: React.FormEvent) {
    e.preventDefault();
    if (!email) { setError('Enter your email address.'); return; }
    setError(''); setLoading(true);
    const res = await supabaseAuth.sendOTP(email);
    setLoading(false);
    if (res.success) { setOtpSent(true); setSuccess('Login code sent to your email.'); }
    else setError(res.error || 'Failed to send code.');
  }

  async function handleVerifyOTP(e: React.FormEvent) {
    e.preventDefault();
    if (!otpCode) { setError('Enter the code from your email.'); return; }
    setError(''); setLoading(true);
    const res = await supabaseAuth.verifyOTP(email, otpCode);
    setLoading(false);
    if (res.success && res.data) {
      login(res.data.token, res.data.user);
      auditLog.login();
      track({ event: 'dashboard_login', props: { method: 'otp' } });
      navigate('/dashboard', { replace: true });
    } else {
      setError(res.error || 'Invalid or expired code.');
    }
  }

  async function handlePasswordReset(e: React.FormEvent) {
    e.preventDefault();
    if (!email) { setError('Enter your email address.'); return; }
    setError(''); setLoading(true);
    const res = await supabaseAuth.sendPasswordReset(email);
    setLoading(false);
    if (res.success) setSuccess('Password reset email sent. Check your inbox.');
    else setError(res.error || 'Failed to send reset email.');
  }

  async function handleGoogle() {
    setError(''); setLoading(true);
    await supabaseAuth.signInWithGoogle();
  }

  async function handleApple() {
    setError(''); setLoading(true);
    await supabaseAuth.signInWithApple();
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: 'var(--grad-hero)' }}>
      <div className="absolute inset-0 neri-grid-bg opacity-40 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(0,210,198,0.12), transparent 70%)', filter: 'blur(40px)' }} />

      <div className="relative w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-2xl border border-[var(--glass-border)] grid place-items-center mb-4"
            style={{ background: 'radial-gradient(circle at 35% 35%, rgba(0,210,198,0.4), rgba(7,17,26,0.9))' }}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path d="M14 4L24 22H4L14 4Z" fill="url(#lg)" />
              <defs><linearGradient id="lg" x1="14" y1="4" x2="14" y2="22" gradientUnits="userSpaceOnUse">
                <stop stopColor="#00D2C6" /><stop offset="1" stopColor="#007A75" />
              </linearGradient></defs>
            </svg>
          </div>
          <h1 className="font-['Space_Grotesk'] text-2xl font-semibold neri-text-gradient">NERI Intelligence OS</h1>
          <p className="mt-1 text-xs text-[var(--neri-mute)]">Admin & Operations Dashboard</p>
        </div>

        <div className="neri-card p-8">
          <div className="flex gap-1 p-1 neri-glass rounded-xl mb-6">
            {([['password', 'Password'], ['otp', 'Magic Link'], ['reset', 'Reset']] as const).map(([key, label]) => (
              <button key={key} onClick={() => { setTab(key); setError(''); setSuccess(''); }}
                className={`flex-1 text-xs py-2 rounded-lg font-medium transition-all ${tab === key
                  ? 'bg-[var(--neri-teal)] text-[var(--neri-bg-0)]'
                  : 'text-[var(--neri-mute)] hover:text-[var(--neri-silver)]'}`}>
                {label}
              </button>
            ))}
          </div>

          {tab === 'password' && (
            <>
              <div className="space-y-2 mb-5">
                <button onClick={handleGoogle} disabled={loading}
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-xl neri-btn-ghost text-sm font-medium">
                  <GoogleIcon /> Continue with Google
                </button>
                <button onClick={handleApple} disabled={loading}
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-xl neri-btn-ghost text-sm font-medium">
                  <AppleIcon /> Continue with Apple
                </button>
                <div className="flex items-center gap-3 my-4">
                  <div className="h-px flex-1 bg-[var(--glass-border)]" />
                  <span className="text-[10px] text-[var(--neri-mute)] uppercase tracking-wider">or</span>
                  <div className="h-px flex-1 bg-[var(--glass-border)]" />
                </div>
              </div>
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@nerigroup.com" className="neri-input" autoComplete="email" required />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">Password</label>
                  <div className="relative">
                    <input type={showPass ? 'text' : 'password'} value={password}
                      onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                      className="neri-input pr-10" autoComplete="current-password" required />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--neri-mute)] hover:text-[var(--neri-silver)]">
                      {showPass
                        ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                        : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>}
                    </button>
                  </div>
                </div>
                {error && <InlineError msg={error} />}
                <Button variant="primary" size="lg" loading={loading} className="w-full rounded-xl">
                  {loading ? 'Authenticating…' : 'Access Dashboard'}
                </Button>
              </form>
            </>
          )}

          {tab === 'otp' && (
            <form onSubmit={otpSent ? handleVerifyOTP : handleSendOTP} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@nerigroup.com" className="neri-input" required disabled={otpSent} />
              </div>
              {otpSent && (
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">6-Digit Code</label>
                  <input type="text" inputMode="numeric" maxLength={6} value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000" className="neri-input tracking-[0.4em] text-center text-lg font-mono" autoFocus />
                </div>
              )}
              {error && <InlineError msg={error} />}
              {success && <InlineSuccess msg={success} />}
              <Button variant="teal" size="lg" loading={loading} className="w-full rounded-xl">
                {loading ? 'Sending…' : otpSent ? 'Verify Code' : 'Send Magic Link'}
              </Button>
              {otpSent && (
                <button type="button" onClick={() => { setOtpSent(false); setOtpCode(''); setSuccess(''); }}
                  className="w-full text-xs text-[var(--neri-mute)] hover:text-[var(--neri-silver)] transition-colors text-center">
                  ← Use a different email
                </button>
              )}
            </form>
          )}

          {tab === 'reset' && (
            <form onSubmit={handlePasswordReset} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@nerigroup.com" className="neri-input" required />
              </div>
              {error && <InlineError msg={error} />}
              {success && <InlineSuccess msg={success} />}
              <Button variant="ghost" size="lg" loading={loading} className="w-full rounded-xl">
                {loading ? 'Sending…' : 'Send Reset Email'}
              </Button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-[var(--glass-border)] flex items-center justify-center gap-2 text-[10px] text-[var(--neri-mute)]">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
            Secured by Supabase Auth · NERI Group © {new Date().getFullYear()}
          </div>
        </div>

        <div className="text-center mt-6">
          <a href="/" className="text-xs text-[var(--neri-mute)] hover:text-[var(--neri-teal)] transition-colors">
            ← Back to NERI Group website
          </a>
        </div>
      </div>
    </div>
  );
}

function InlineError({ msg }: { msg: string }) {
  return (
    <div className="flex items-center gap-2 text-xs text-red-400 bg-red-900/20 border border-red-500/20 rounded-lg px-3 py-2.5">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>{msg}
    </div>
  );
}
function InlineSuccess({ msg }: { msg: string }) {
  return (
    <div className="flex items-center gap-2 text-xs text-[var(--neri-teal)] bg-[rgba(0,210,198,0.08)] border border-[rgba(0,210,198,0.2)] rounded-lg px-3 py-2.5">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
      </svg>{msg}
    </div>
  );
}
function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}
function AppleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  );
}
