import { useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { Button, SectionHeader, Divider } from '@/components/ui';
import { useAuthStore } from '@/store';
import { auditLog } from '@/services/auditService';
import { track } from '@/lib/analytics';
import { isDemoMode } from '@/lib/demo';

export function SettingsPage() {
  const { user } = useAuthStore();
  const [saved, setSaved] = useState(false);
  const [apiBase, setApiBase] = useState(import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000');
  const [notifEmails, setNotifEmails] = useState(true);
  const [autoPublish, setAutoPublish] = useState(false);
  const [timezone, setTimezone] = useState('America/New_York');

  function handleSave() {
    setSaved(true);
    auditLog.settingsChanged({ apiBase, notifEmails, autoPublish, timezone });
    track({ event: 'settings_saved' });
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="animate-fade-in">
      <Topbar title="Settings" subtitle="System configuration & preferences" />

      <div className="p-6 max-w-2xl space-y-6">
        {/* Profile */}
        <div className="neri-card p-6">
          <SectionHeader title="Admin Profile" subtitle="Your account details" />
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-2xl grid place-items-center text-xl font-bold text-[var(--neri-bg-0)]"
                style={{ background: 'var(--grad-teal)' }}
              >
                {user?.name?.[0] ?? 'A'}
              </div>
              <div>
                <div className="text-sm font-semibold text-[var(--neri-silver)]">{user?.name ?? 'Admin User'}</div>
                <div className="text-xs text-[var(--neri-mute)]">{user?.email ?? 'admin@nerigroup.com'}</div>
                <div className="mt-1 text-[10px] px-2 py-0.5 rounded-full neri-glass text-[var(--neri-teal)] inline-block capitalize">
                  {user?.role ?? 'super_admin'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* API Config */}
        <div className="neri-card p-6">
          <SectionHeader title="API Configuration" subtitle="Backend connection settings" />
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">
                Backend API Base URL
              </label>
              <input
                type="text"
                value={apiBase}
                onChange={(e) => setApiBase(e.target.value)}
                className="neri-input font-mono text-xs"
                placeholder="https://your-backend.vercel.app"
              />
              <p className="mt-1.5 text-[11px] text-[var(--neri-mute)]">
                This is the NERI backend URL. All dashboard API calls route here.
              </p>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl neri-glass">
              <div>
                <div className="text-xs font-medium text-[var(--neri-silver)]">Connection Status</div>
                <div className="text-[11px] text-[var(--neri-mute)] mt-0.5">Last checked: just now</div>
              </div>
              <div className="flex items-center gap-2 text-xs text-[var(--neri-teal)]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 rounded-full bg-[var(--neri-teal)] animate-ping opacity-75" />
                  <span className="relative rounded-full bg-[var(--neri-teal)] h-2 w-2" />
                </span>
                Connected
              </div>
            </div>
          </div>
        </div>

        {/* Publishing */}
        <div className="neri-card p-6">
          <SectionHeader title="Card Publishing" subtitle="Control how picks are published" />
          <div className="space-y-4">
            <Toggle
              label="Auto-publish cards at scheduled time"
              description="Automatically publish the daily card at 9:00 AM ET without manual approval"
              checked={autoPublish}
              onChange={setAutoPublish}
            />
            <Divider />
            <Toggle
              label="Email notifications on publish"
              description="Send admin email confirmation whenever a card is published to subscribers"
              checked={notifEmails}
              onChange={setNotifEmails}
            />
            <Divider />
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[var(--neri-mute)] mb-1.5">
                Default Timezone
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="neri-select w-full"
              >
                <option value="America/New_York">Eastern Time (ET)</option>
                <option value="America/Chicago">Central Time (CT)</option>
                <option value="America/Denver">Mountain Time (MT)</option>
                <option value="America/Los_Angeles">Pacific Time (PT)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
          </div>
        </div>

        {/* Branding */}
        <div className="neri-card p-6">
          <SectionHeader title="Platform Identity" />
          <div className="space-y-3">
            {[
              { label: 'Platform Name', value: 'NERI Group' },
              { label: 'Tagline', value: 'Predictive Sports Intelligence' },
              { label: 'Weekly Price', value: '$99 / Week' },
              { label: 'Support Email', value: 'support@nerigroup.com' },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-2">
                <span className="text-xs text-[var(--neri-mute)]">{label}</span>
                <span className="text-xs font-medium text-[var(--neri-silver)]">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Danger zone */}
        <div className="neri-card p-6 border-[rgba(240,100,35,0.2)]">
          <SectionHeader title="Danger Zone" subtitle="Irreversible operations" />
          <div className="flex items-center justify-between p-4 rounded-xl bg-[rgba(240,100,35,0.06)] border border-[rgba(240,100,35,0.15)]">
            <div>
              <div className="text-xs font-medium text-[var(--neri-silver)]">Clear today's card</div>
              <div className="text-[11px] text-[var(--neri-mute)] mt-0.5">Deletes all picks for today. Cannot be undone.</div>
            </div>
            <Button variant="danger" size="sm">Clear Card</Button>
          </div>
        </div>

        {/* Save */}
        <div className="flex items-center gap-3">
          <Button variant="teal" size="lg" onClick={handleSave}>
            {saved ? '✓ Saved' : 'Save Settings'}
          </Button>
          {saved && <span className="text-xs text-[var(--neri-teal)]">Settings saved successfully</span>}
        </div>
      </div>
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1">
        <div className="text-xs font-medium text-[var(--neri-silver)]">{label}</div>
        {description && <div className="mt-0.5 text-[11px] text-[var(--neri-mute)]">{description}</div>}
      </div>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200 focus:outline-none ${
          checked ? 'bg-[var(--neri-teal)]' : 'bg-white/10'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 mt-0.5 ${
            checked ? 'translate-x-4.5' : 'translate-x-0.5'
          }`}
          style={{ transform: checked ? 'translateX(18px)' : 'translateX(2px)' }}
        />
      </button>
    </div>
  );
}
