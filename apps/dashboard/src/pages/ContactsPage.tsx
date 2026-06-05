import { isDemoMode } from '@/lib/demo';
import { useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { Button, Badge, Skeleton, EmptyState, ErrorBanner } from '@/components/ui';
import { useContacts } from '@/hooks/useQueries';
import { contactService } from '@/services/api';
import { cn, formatDateTime, truncate } from '@/lib/utils';
import type { ContactInquiry } from '@/types';

function mockContacts(): ContactInquiry[] {
  return [
    { id: '1', name: 'Michael Torres', email: 'mtorres@example.com', subject: 'Premium access inquiry', message: "Hi, I'm interested in subscribing. Can you tell me more about what's included with the $99/week plan? Specifically around the number of picks per day.", createdAt: new Date(Date.now() - 3600000).toISOString(), read: false },
    { id: '2', name: 'Stephanie Wu', email: 'swu@example.com', subject: 'Refund request', message: "I signed up last week but haven't been able to access the card. Please help.", createdAt: new Date(Date.now() - 7200000 * 3).toISOString(), read: false },
    { id: '3', name: 'Brian Lawson', email: 'brian.l@example.com', subject: 'Partnership proposal', message: "I run a sports analytics newsletter with 12k subscribers and would love to explore a partnership opportunity with NERI Group.", createdAt: new Date(Date.now() - 86400000).toISOString(), read: true },
    { id: '4', name: 'Nadia Hassan', email: 'nhassan@example.com', subject: 'Technical issue', message: "The archive page is not loading for me. I'm getting a blank screen on mobile (iPhone 15 Pro).", createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), read: true },
    { id: '5', name: 'Connor Blake', email: 'connorb@example.com', subject: 'MLB season question', message: "Will NERI Group be covering MLB starting in the new season? That's the main sport I follow.", createdAt: new Date(Date.now() - 86400000 * 3).toISOString(), read: false },
  ];
}

export function ContactsPage() {
  const [page] = useState(1);
  const [selected, setSelected] = useState<ContactInquiry | null>(null);
  const [readFilter, setReadFilter] = useState<'all' | 'unread' | 'read'>('all');
  const { data: contactsRes, isLoading, error, refetch } = useContacts(page);

  const contacts = contactsRes?.success && contactsRes.data ? contactsRes.data.items : (isDemoMode() ? mockContacts() : []);
  const filtered = contacts.filter((c) => {
    if (readFilter === 'unread') return !c.read;
    if (readFilter === 'read') return c.read;
    return true;
  });

  const unreadCount = contacts.filter((c) => !c.read).length;

  async function handleSelect(contact: ContactInquiry) {
    setSelected(contact);
    if (!contact.read) {
      await contactService.markRead(contact.id);
      refetch();
    }
  }

  return (
    <div className="animate-fade-in">
      <Topbar
        title="Inquiries"
        subtitle={`${unreadCount} unread message${unreadCount !== 1 ? 's' : ''}`}
        actions={
          <Button variant="ghost" size="sm" onClick={() => refetch()} icon={<RefreshIcon size={13} />}>
            Refresh
          </Button>
        }
      />

      <div className="p-6">
        {error && (
          <div className="mb-4">
            <ErrorBanner message="Failed to load inquiries." onRetry={refetch} />
          </div>
        )}

        <div className="flex gap-6 h-[calc(100vh-9rem)]">
          {/* List */}
          <div className="w-full max-w-sm flex flex-col gap-3">
            {/* Filter tabs */}
            <div className="flex items-center gap-1 p-1 neri-glass rounded-xl shrink-0">
              {(['all', 'unread', 'read'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setReadFilter(f)}
                  className={cn(
                    'flex-1 text-xs px-3 py-1.5 rounded-lg font-medium transition-all capitalize',
                    readFilter === f
                      ? 'bg-[var(--neri-teal)] text-[var(--neri-bg-0)]'
                      : 'text-[var(--neri-mute)] hover:text-[var(--neri-silver)]',
                  )}
                >
                  {f} {f === 'unread' && unreadCount > 0 && `(${unreadCount})`}
                </button>
              ))}
            </div>

            {/* Contact list */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {isLoading ? (
                <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
              ) : filtered.length === 0 ? (
                <EmptyState title="No inquiries" description="All caught up!" />
              ) : (
                filtered.map((contact) => (
                  <button
                    key={contact.id}
                    onClick={() => handleSelect(contact)}
                    className={cn(
                      'w-full text-left neri-card p-4 transition-all duration-200',
                      selected?.id === contact.id && 'border-[rgba(0,210,198,0.35)] bg-[rgba(0,210,198,0.04)]',
                      !contact.read && 'border-l-2 border-l-[var(--neri-orange)]',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        {!contact.read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--neri-orange)] shrink-0" />
                        )}
                        <span className="text-xs font-semibold text-[var(--neri-silver)] truncate">{contact.name}</span>
                      </div>
                      <span className="text-[10px] text-[var(--neri-mute)] shrink-0">
                        {new Date(contact.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-[var(--neri-mute)] truncate mb-1">{contact.subject}</div>
                    <div className="text-[11px] text-[var(--neri-mute)] opacity-70 truncate">{contact.message}</div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Detail panel */}
          <div className="flex-1 neri-card overflow-hidden flex flex-col">
            {selected ? (
              <>
                <div className="px-6 py-5 border-b border-[var(--glass-border)]">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-['Space_Grotesk'] font-semibold text-[var(--neri-silver)]">{selected.subject}</h3>
                      <p className="mt-1 text-xs text-[var(--neri-mute)]">
                        From <span className="text-[var(--neri-silver)]">{selected.name}</span>
                        {' · '}<a href={`mailto:${selected.email}`} className="text-[var(--neri-teal)] hover:underline">{selected.email}</a>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={selected.read ? 'mute' : 'orange'} size="sm">
                        {selected.read ? 'Read' : 'Unread'}
                      </Badge>
                      <span className="text-[11px] text-[var(--neri-mute)]">{formatDateTime(selected.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                  <p className="text-sm text-[var(--neri-silver)] leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                </div>

                <div className="px-6 py-4 border-t border-[var(--glass-border)]">
                  <a
                    href={`mailto:${selected.email}?subject=Re: ${selected.subject}`}
                    className="inline-flex items-center gap-2 neri-btn-primary px-5 py-2.5 rounded-full text-sm font-medium"
                  >
                    <MailIcon size={14} /> Reply via Email
                  </a>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <EmptyState
                  icon={<MailIcon size={24} />}
                  title="Select an inquiry"
                  description="Click a message on the left to read it here."
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function RefreshIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" /></svg>;
}
function MailIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>;
}
