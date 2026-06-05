import { useState, useEffect } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { Button, SectionHeader, Badge, Skeleton, ErrorBanner } from '@/components/ui';
import { supabaseAuth, sessionService } from '@/services/authService';
import { auditLog } from '@/services/auditService';
import { track } from '@/lib/analytics';
import { useAuthStore, useSecurityStore } from '@/store';
import { formatDateTime } from '@/lib/utils';
import type { ActiveSession } from '@/types';

export function SecurityCenterPage() {
  const { user, logout } = useAuthStore();
  const { sessions, setSessions, revokeSession } = useSecurityStore();
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [mfaLoading, setMfaLoading] = useState(false);
  const [enrollData, setEnrollData] = useState<{ qrCode: string; secret: string; factorId: string } | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [factorId, setFactorId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    track({ event: 'security_center_viewed' });
    loadSessions();
    loadMFAStatus();
  }, []);

  async function loadSessions() {
    setLoadingSessions(true);
    const res = await sessionService.getActiveSessions();
    if (res.success && res.data) setSessions(res.data);
    setLoadingSessions(false);
  }

  async function loadMFAStatus() {
    const res = await supabaseAuth.getMFAStatus();
    if (res.success && res.data) setMfaEnabled(res.data.enabled);
  }

  async function handleRevokeSession(sessionId: string) {
    const res = await sessionService.revokeSession(sessionId);
    if (res.success) {
      revokeSession(sessionId);
      auditLog.sessionRevoked(sessionId);
      track({ event: 'session_revoked' });
    }
  }

  async function handleRevokeAll() {
    await supabaseAuth.signOutAllDevices();
    auditLog.logout();
    logout();
  }

  async function handleEnrollMFA() {
    setError(''); setMfaLoading(true);
    const res = await supabaseAuth.enrollMFA();
    setMfaLoading(false);
    if (res.success && res.data) {
      setEnrollData(res.data);
      setFactorId(res.data.factorId);
    } else {
      setError(res.error || 'Failed to start MFA enrollment.');
    }
  }

  async function handleVerifyMFA(e: React.FormEvent) {
    e.preventDefault();
    if (!verifyCode || verifyCode.length < 6) { setError('Enter the 6-digit code.'); return; }
    setError(''); setMfaLoading(true);
    const res = await supabaseAuth.verifyMFA(factorId, verifyCode);
    setMfaLoading(false);
    if (res.success) {
      setMfaEnabled(true);
      setEnrollData(null);
      setVerifyCode('');
      setSuccess('MFA enabled successfully.');
      auditLog.mfaEnabled();
      track({ event: 'mfa_enabled' });
    } else {
      setError(res.error || 'Invalid code. Please try again.');
    }
  }

  async function handleDisableMFA() {
    if (!confirm('Are you sure you want to disable MFA? This reduces your account security.')) return;
    setMfaLoading(true);
    const res = await supabaseAuth.unenrollMFA(factorId);
    setMfaLoading(false);
    if (res.success) {
      setMfaEnabled(false);
      setSuccess('MFA disabled.');
      auditLog.mfaDisabled();
      track({ event: 'mfa_disabled' });
    } else {
      setError(res.error || 'Failed to disable MFA.');
    }
  }

  return (
    <div className="animate-fade-in">
      <Topbar
        title="Security Center"
        subtitle="Authentication, sessions & access control"
      />

      <div className="p-6 max-w-3xl space-y-6">
        {error && <ErrorBanner message={error} onRetry={() => setError('')} />}
        {success && (
          <div className="flex items-center gap-2 text-xs text-[var(--neri-teal)] bg-[rgba(0,210,198,0.08)] border border-[rgba(0,210,198,0.2)] rounded-xl px-4 py-3">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            {success}
          </div>
        )}

        {/* Account overview */}
        <div className="neri-card p-6">
          <SectionHeader title="Account Identity" subtitle="Your authenticated admin profile" />
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl grid place-items-center text-xl font-bold text-[var(--neri-bg-0)]"
              style={{ background: 'var(--grad-teal)' }}>
              {user?.name?.[0] ?? 'A'}
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-[var(--neri-silver)]">{user?.name}</div>
              <div className="text-xs text-[var(--neri-mute)]">{user?.email}</div>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="teal" size="sm">{user?.role?.replace('_', ' ')}</Badge>
                <Badge variant={mfaEnabled ? 'teal' : 'orange'} size="sm">
                  MFA {mfaEnabled ? 'ON' : 'OFF'}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* MFA */}
        <div className="neri-card p-6">
          <SectionHeader
            title="Multi-Factor Authentication"
            subtitle="Add an extra layer of security using an authenticator app (Google Authenticator, Authy)"
          />

          {enrollData ? (
            <div className="space-y-5">
              <div className="p-4 rounded-xl neri-glass text-xs text-[var(--neri-mute)]">
                Scan this QR code with your authenticator app, then enter the 6-digit code below to confirm.
              </div>
              {/* QR placeholder — real qrCode is a data URI from Supabase */}
              <div className="flex justify-center">
                <div className="w-44 h-44 bg-white rounded-2xl grid place-items-center overflow-hidden">
                  {enrollData.qrCode.startsWith('data:') ? (
                    <img src={enrollData.qrCode} alt="MFA QR Code" className="w-full h-full" />
                  ) : (
                    <div className="text-[10px] text-gray-500 text-center p-3 break-all">{enrollData.qrCode}</div>
                  )}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--neri-bg-2)] border border-[var(--glass-border)]">
                <div className="text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1">Manual Secret</div>
                <code className="text-xs font-mono text-[var(--neri-teal)] break-all">{enrollData.secret}</code>
              </div>
              <form onSubmit={handleVerifyMFA} className="flex gap-3">
                <input
                  type="text" inputMode="numeric" maxLength={6} value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="neri-input flex-1 tracking-[0.4em] text-center text-lg font-mono"
                  autoFocus
                />
                <Button variant="teal" size="md" loading={mfaLoading}>Verify & Enable</Button>
              </form>
              <button onClick={() => setEnrollData(null)}
                className="text-xs text-[var(--neri-mute)] hover:text-[var(--neri-silver)] transition-colors">
                Cancel
              </button>
            </div>
          ) : mfaEnabled ? (
            <div className="flex items-center justify-between p-4 rounded-xl bg-[rgba(0,210,198,0.06)] border border-[rgba(0,210,198,0.15)]">
              <div>
                <div className="text-xs font-semibold text-[var(--neri-teal)]">✓ MFA is active</div>
                <div className="text-[11px] text-[var(--neri-mute)] mt-0.5">Your account is protected with TOTP authentication</div>
              </div>
              <Button variant="danger" size="sm" loading={mfaLoading} onClick={handleDisableMFA}>Disable</Button>
            </div>
          ) : (
            <div className="flex items-center justify-between p-4 rounded-xl bg-[rgba(240,100,35,0.06)] border border-[rgba(240,100,35,0.15)]">
              <div>
                <div className="text-xs font-semibold text-[var(--neri-orange)]">MFA not enabled</div>
                <div className="text-[11px] text-[var(--neri-mute)] mt-0.5">Strongly recommended for admin accounts</div>
              </div>
              <Button variant="primary" size="sm" loading={mfaLoading} onClick={handleEnrollMFA}>Enable MFA</Button>
            </div>
          )}
        </div>

        {/* Active Sessions */}
        <div className="neri-card overflow-hidden">
          <div className="px-6 py-5 border-b border-[var(--glass-border)] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-['Space_Grotesk'] font-semibold text-[var(--neri-silver)]">Active Sessions</h3>
              <p className="mt-0.5 text-xs text-[var(--neri-mute)]">Devices currently signed into your account</p>
            </div>
            <Button variant="danger" size="sm" onClick={handleRevokeAll}>
              Logout All Devices
            </Button>
          </div>

          {loadingSessions ? (
            <div className="p-6 space-y-3">{[...Array(2)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
          ) : sessions.length === 0 ? (
            <div className="p-6 text-center text-xs text-[var(--neri-mute)]">No active sessions found.</div>
          ) : (
            <div className="divide-y divide-[var(--glass-border)]">
              {sessions.map((session) => (
                <SessionRow
                  key={session.id}
                  session={session}
                  onRevoke={() => handleRevokeSession(session.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Security checklist */}
        <div className="neri-card p-6">
          <SectionHeader title="Security Checklist" subtitle="Recommended actions for your account" />
          <div className="space-y-3">
            {[
              { label: 'Email verified', done: true },
              { label: 'Strong password set', done: true },
              { label: 'MFA / TOTP enabled', done: mfaEnabled },
              { label: 'Recovery codes generated', done: false },
              { label: 'Recent login review completed', done: sessions.length > 0 },
            ].map(({ label, done }) => (
              <div key={label} className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded-full grid place-items-center text-[10px] ${done
                  ? 'bg-[rgba(0,210,198,0.15)] text-[var(--neri-teal)]'
                  : 'bg-white/5 text-[var(--neri-mute)]'}`}>
                  {done ? '✓' : '○'}
                </div>
                <span className={`text-xs ${done ? 'text-[var(--neri-silver)]' : 'text-[var(--neri-mute)]'}`}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SessionRow({ session, onRevoke }: { session: ActiveSession; onRevoke: () => void }) {
  return (
    <div className={`flex items-center gap-4 px-6 py-4 ${session.suspicious ? 'bg-[rgba(240,100,35,0.04)]' : ''}`}>
      <div className="w-9 h-9 rounded-xl neri-glass grid place-items-center text-[var(--neri-mute)] shrink-0">
        <DeviceIcon />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[var(--neri-silver)]">{session.deviceName}</span>
          {session.isCurrent && <Badge variant="teal" size="sm">Current</Badge>}
          {session.suspicious && <Badge variant="orange" size="sm">Suspicious</Badge>}
        </div>
        <div className="text-[10px] text-[var(--neri-mute)] mt-0.5">
          {session.browser} · {session.os} · {session.ipAddress}
          {session.location && ` · ${session.location}`}
        </div>
        <div className="text-[10px] text-[var(--neri-mute)]">
          Last active: {formatDateTime(session.lastActiveAt)}
        </div>
      </div>
      {!session.isCurrent && (
        <Button variant="danger" size="sm" onClick={onRevoke}>Revoke</Button>
      )}
    </div>
  );
}

function DeviceIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}
