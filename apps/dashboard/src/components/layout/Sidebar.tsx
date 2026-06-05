import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuthStore, useUIStore } from '@/store';

const navItems = [
  {
    group: 'Intelligence',
    items: [
      { path: '/dashboard', label: 'Overview', icon: IconGrid, exact: true },
      { path: '/dashboard/card', label: "Today's Card", icon: IconCard },
      { path: '/dashboard/proof', label: 'Proof Wall', icon: IconProof },
      { path: '/dashboard/archive', label: 'Archive', icon: IconArchive },
    ],
  },
  {
    group: 'Management',
    items: [
      { path: '/dashboard/subscribers', label: 'Subscribers', icon: IconUsers },
      { path: '/dashboard/waitlist', label: 'Waitlist', icon: IconWaitlist },
      { path: '/dashboard/contacts', label: 'Inquiries', icon: IconMail },
    ],
  },
  {
    group: 'System',
    items: [
      { path: '/dashboard/security', label: 'Security', icon: IconShield },
      { path: '/dashboard/audit', label: 'Audit Log', icon: IconAudit },
      { path: '/dashboard/settings', label: 'Settings', icon: IconSettings },
    ],
  },
];

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const { user, logout } = useAuthStore();
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 flex flex-col neri-sidebar transition-all duration-300',
          sidebarOpen ? 'w-60' : 'w-16',
          'lg:static lg:z-auto',
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-[var(--glass-border)] shrink-0">
          <div className="w-8 h-8 rounded-lg shrink-0 overflow-hidden border border-[var(--glass-border)]">
            <div
              className="w-full h-full"
              style={{ background: 'radial-gradient(circle at 35% 35%, rgba(0,210,198,0.9), rgba(0,80,90,0.9))' }}
            />
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <div className="text-sm font-['Space_Grotesk'] font-semibold text-[var(--neri-silver)] truncate">NERI Group</div>
              <div className="text-[9px] uppercase tracking-[0.2em] text-[var(--neri-teal)]">Intelligence OS</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-2">
          {navItems.map((group) => (
            <div key={group.group} className="mb-5">
              {sidebarOpen && (
                <div className="px-3 mb-2 text-[9px] uppercase tracking-[0.22em] text-[var(--neri-mute)]">
                  {group.group}
                </div>
              )}
              {group.items.map((item) => {
                const isActive = item.exact
                  ? location.pathname === item.path
                  : location.pathname.startsWith(item.path);
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => window.innerWidth < 1024 && setSidebarOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium mb-1 transition-all duration-200 group relative',
                      isActive
                        ? 'bg-[rgba(0,210,198,0.12)] text-[var(--neri-teal)] border border-[rgba(0,210,198,0.2)]'
                        : 'text-[var(--neri-mute)] hover:text-[var(--neri-silver)] hover:bg-white/5',
                    )}
                  >
                    {/* Active glow */}
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r bg-[var(--neri-teal)] shadow-[0_0_8px_rgba(0,210,198,0.8)]" />
                    )}
                    <item.icon
                      size={16}
                      className={cn('shrink-0', isActive ? 'text-[var(--neri-teal)]' : 'text-[var(--neri-mute)] group-hover:text-[var(--neri-silver)]')}
                    />
                    {sidebarOpen && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        {/* User */}
        <div className="px-2 pb-4 shrink-0 border-t border-[var(--glass-border)] pt-4">
          {sidebarOpen ? (
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl neri-glass">
              <div className="w-7 h-7 rounded-full shrink-0 grid place-items-center text-[10px] font-bold text-[var(--neri-bg-0)]"
                style={{ background: 'var(--grad-teal)' }}>
                {user?.name?.[0] ?? 'A'}
              </div>
              <div className="flex-1 overflow-hidden min-w-0">
                <div className="text-xs font-medium text-[var(--neri-silver)] truncate">{user?.name ?? 'Admin'}</div>
                <div className="text-[10px] text-[var(--neri-mute)] truncate">{user?.role ?? 'admin'}</div>
              </div>
              <button onClick={logout} className="text-[var(--neri-mute)] hover:text-[var(--neri-orange)] transition-colors shrink-0">
                <IconLogout size={14} />
              </button>
            </div>
          ) : (
            <button
              onClick={logout}
              className="w-full flex items-center justify-center py-2.5 text-[var(--neri-mute)] hover:text-[var(--neri-orange)] transition-colors"
            >
              <IconLogout size={16} />
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

// ─── Inline SVG Icons ─────────────────────────────────────────────────────────
function IconGrid({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
    </svg>
  );
}
function IconCard({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  );
}
function IconProof({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}
function IconArchive({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" /><line x1="10" y1="12" x2="14" y2="12" />
    </svg>
  );
}
function IconUsers({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" />
    </svg>
  );
}
function IconWaitlist({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}
function IconMail({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
    </svg>
  );
}
function IconSettings({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
    </svg>
  );
}
function IconLogout({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}
function IconShield({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
function IconAudit({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
    </svg>
  );
}
