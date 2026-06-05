import { useUIStore } from '@/store';
import { cn } from '@/lib/utils';

interface TopbarProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Topbar({ title, subtitle, actions }: TopbarProps) {
  const { toggleSidebar, sidebarOpen } = useUIStore();

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-[var(--glass-border)] bg-[var(--neri-bg-0)]/80 backdrop-blur-xl sticky top-0 z-10">
      <div className="flex items-center gap-4">
        {/* Hamburger */}
        <button
          onClick={toggleSidebar}
          className="w-8 h-8 rounded-lg neri-glass grid place-items-center text-[var(--neri-mute)] hover:text-[var(--neri-silver)] transition-colors"
          aria-label="Toggle sidebar"
        >
          <HamburgerIcon open={sidebarOpen} />
        </button>

        <div>
          <h1 className="text-sm font-['Space_Grotesk'] font-semibold text-[var(--neri-silver)]">{title}</h1>
          {subtitle && <p className="text-[11px] text-[var(--neri-mute)]">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Live indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full neri-glass text-[10px] text-[var(--neri-mute)] uppercase tracking-wider">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inset-0 rounded-full bg-[var(--neri-teal)] animate-ping opacity-75" />
            <span className="relative rounded-full bg-[var(--neri-teal)] h-1.5 w-1.5" />
          </span>
          Live
        </div>

        {actions}

        {/* Clock */}
        <LiveClock />
      </div>
    </header>
  );
}

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect
        x="2" y={open ? '7' : '3'}
        width="12" height="1.5"
        rx="1"
        fill="currentColor"
        className="transition-all duration-200"
        style={{ transform: open ? 'rotate(45deg)' : 'none', transformOrigin: 'center' }}
      />
      <rect
        x="2" y="7"
        width="12" height="1.5"
        rx="1"
        fill="currentColor"
        className="transition-all duration-200"
        style={{ opacity: open ? 0 : 1 }}
      />
      <rect
        x="2" y={open ? '7' : '11'}
        width="12" height="1.5"
        rx="1"
        fill="currentColor"
        className="transition-all duration-200"
        style={{ transform: open ? 'rotate(-45deg)' : 'none', transformOrigin: 'center' }}
      />
    </svg>
  );
}

function LiveClock() {
  const [time, setTime] = React.useState('');

  React.useEffect(() => {
    const update = () => {
      setTime(new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
        timeZone: 'America/New_York',
      }) + ' ET');
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="hidden md:block text-[11px] font-mono text-[var(--neri-mute)] tabular-nums">
      {time}
    </div>
  );
}

import React from 'react';
