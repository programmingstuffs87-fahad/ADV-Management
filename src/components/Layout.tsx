import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, Briefcase, Calendar, FileText, CheckSquare,
  DollarSign, Bot, BarChart2, Users2, Settings, ChevronLeft, ChevronRight,
  Search, Plus, Bell, HelpCircle, User, Scale, Shield,
  Home, Clock, X, Check, AlertCircle, Info, Database
} from 'lucide-react';
import type { Page, AppState, Toast } from '../types';

const NAV_ITEMS: { id: Page; label: string; icon: React.FC<{ size?: number; className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'clients', label: 'Clients', icon: Users },
  { id: 'cases', label: 'Cases', icon: Briefcase },
  { id: 'hearings', label: 'Hearings', icon: Scale },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'finance', label: 'Finance', icon: DollarSign },
  { id: 'ai-assistant', label: 'AI Assistant', icon: Bot },
  { id: 'reports', label: 'Reports', icon: BarChart2 },
  { id: 'staff', label: 'Staff', icon: Users2 },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'roles', label: 'Roles', icon: Shield },
  { id: 'audit-logs', label: 'Audit Logs', icon: FileText },
  { id: 'backup-recovery', label: 'Backup & Restore', icon: Database },
];

interface LayoutProps {
  state: AppState;
  children: React.ReactNode;
  onNavigate: (page: Page, id?: string) => void;
  onToggleSidebar: () => void;
  onOpenSearch: () => void;
  onOpenQuickAdd: () => void;
  onMarkNotificationRead: (id: string) => void;
  onDismissToast: (id: string) => void;
}

export default function Layout({
  state, children, onNavigate, onToggleSidebar, onOpenSearch, onOpenQuickAdd,
  onMarkNotificationRead, onDismissToast
}: LayoutProps) {
  const { session } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await window.api.notifications.unread();
        if (res.success && res.data !== undefined) {
          setUnreadCount(res.data);
        }
      } catch (err) {}
    };
    
    if (session) {
      fetchUnread();
      const interval = setInterval(fetchUnread, 30000);
      return () => clearInterval(interval);
    }
  }, [session]);

  const unread = Math.max(unreadCount, state.notifications.filter(n => !n.read).length);
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onOpenSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenSearch]);

  const pageTitle: Record<Page, string> = {
    dashboard: 'Dashboard', clients: 'Clients', 'client-profile': 'Client Profile',
    cases: 'Cases', 'case-detail': 'Case Details', hearings: 'Hearings',
    calendar: 'Calendar', documents: 'Documents', tasks: 'Tasks',
    finance: 'Finance', 'ai-assistant': 'AI Assistant', reports: 'Reports',
    staff: 'Staff', 'staff-detail': 'Staff Detail', settings: 'Settings',
    roles: 'Roles', 'audit-logs': 'Audit Logs', profile: 'Profile',
    'backup-recovery': 'Backup & Restore', notifications: 'Notifications',
    communications: 'Communications'
  };

  const notifIcon = (type: string) => {
    if (type === 'payment') return <Check size={14} className="text-green-400" />;
    if (type === 'deadline') return <AlertCircle size={14} className="text-amber-400" />;
    if (type === 'hearing') return <Clock size={14} className="text-blue-400" />;
    return <Info size={14} className="text-violet-400" />;
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', background: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside style={{
        width: state.sidebarCollapsed ? 64 : 220,
        minWidth: state.sidebarCollapsed ? 64 : 220,
        background: 'var(--bg-sidebar)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 200ms ease, min-width 200ms ease',
        overflow: 'hidden',
        zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{
          padding: state.sidebarCollapsed ? '18px 0' : '18px 20px',
          display: 'flex', alignItems: 'center', gap: 10,
          borderBottom: '1px solid var(--border)',
          justifyContent: state.sidebarCollapsed ? 'center' : 'flex-start',
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: 6,
            background: 'linear-gradient(135deg, var(--blue) 0%, var(--violet) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <Scale size={14} color="white" />
          </div>
          {!state.sidebarCollapsed && (
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 600, letterSpacing: 0.3, color: 'var(--text)', lineHeight: 1.2 }}>LexPro</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 0.5 }}>LEGAL MANAGEMENT</div>
              {import.meta.env.VITE_DEV_AUTH_BYPASS === 'true' && (
                <div style={{ fontSize: 9, color: 'var(--amber)', fontWeight: 600, letterSpacing: 0.5, marginTop: 4 }}>DEV MODE</div>
              )}
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '12px 0' }}>
          {NAV_ITEMS.map(item => {
            const active = state.currentPage === item.id ||
              (item.id === 'clients' && state.currentPage === 'client-profile') ||
              (item.id === 'cases' && state.currentPage === 'case-detail');
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                title={state.sidebarCollapsed ? item.label : undefined}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center',
                  gap: 10, padding: state.sidebarCollapsed ? '9px 0' : '9px 16px',
                  justifyContent: state.sidebarCollapsed ? 'center' : 'flex-start',
                  background: active ? 'var(--blue-subtle)' : 'transparent',
                  border: 'none',
                  borderLeft: active ? '2px solid var(--blue)' : '2px solid transparent',
                  color: active ? 'var(--blue-light)' : 'var(--text-muted)',
                  cursor: 'pointer', fontSize: 13, fontWeight: active ? 500 : 400,
                  borderRadius: 0,
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'; }}
                onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                <item.icon size={16} />
                {!state.sidebarCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <div style={{ borderTop: '1px solid var(--border)', padding: '12px', display: 'flex', justifyContent: state.sidebarCollapsed ? 'center' : 'flex-end' }}>
          <button
            onClick={onToggleSidebar}
            style={{
              background: 'var(--bg-elevated)', border: '1px solid var(--border)',
              borderRadius: 6, padding: '5px 8px', color: 'var(--text-muted)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
          >
            {state.sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <header style={{
          height: 56, borderBottom: '1px solid var(--border)',
          background: 'var(--bg-sidebar)', display: 'flex', alignItems: 'center',
          padding: '0 20px', gap: 12, flexShrink: 0
        }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 340 }}>
            <button
              onClick={onOpenSearch}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: '6px', padding: '7px 12px', color: 'var(--text-muted)',
                cursor: 'pointer', textAlign: 'left'
              }}>
              <Search size={14} />
              <span style={{ flex: 1, fontSize: 13 }}>Search clients, cases, documents...</span>
              <span style={{ fontSize: 11, background: 'var(--bg-elevated)', padding: '2px 6px', borderRadius: 4, border: '1px solid var(--border)', color: 'var(--text-muted)' }}>⌘K</span>
            </button>
          </div>

          <div style={{ flex: 1 }} />

          {/* Quick Add */}
          <button
            onClick={onOpenQuickAdd}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'var(--blue)', color: 'white', border: 'none',
              borderRadius: 7, padding: '7px 14px', cursor: 'pointer',
              fontSize: 13, fontWeight: 500
            }}
          >
            <Plus size={14} />
            Add
          </button>

          {/* Notifications */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
              style={{
                background: notifOpen ? 'var(--bg-card)' : 'transparent',
                border: '1px solid transparent',
                borderColor: notifOpen ? 'var(--border)' : 'transparent',
                borderRadius: 7, padding: '7px', color: 'var(--text-muted)',
                cursor: 'pointer', position: 'relative', display: 'flex'
              }}
            >
              <Bell size={16} />
              {unread > 0 && (
                <span style={{
                  position: 'absolute', top: 3, right: 3, width: 8, height: 8,
                  background: 'var(--red)', borderRadius: '50%'
                }} />
              )}
            </button>
            {notifOpen && (
              <div style={{
                position: 'absolute', right: 0, top: '100%', marginTop: 8,
                width: 360, background: 'var(--bg-card)', border: '1px solid var(--border-medium)',
                borderRadius: '6px', boxShadow: '0 20px 40px rgba(0,0,0,0.4)', zIndex: 100, overflow: 'hidden'
              }}>
                <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>Notifications</span>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <span onClick={async () => { await window.api.notifications.markAllRead(); setNotifOpen(false); }} style={{ fontSize: 12, color: 'var(--blue-light)', cursor: 'pointer' }}>Mark all read</span>
                    <span onClick={() => { onNavigate('notifications'); setNotifOpen(false); }} style={{ fontSize: 12, color: 'var(--text-muted)', cursor: 'pointer' }}>View All</span>
                  </div>
                </div>
                <div style={{ maxHeight: 380, overflowY: 'auto' }}>
                  {state.notifications.length === 0 ? (
                    <div style={{ padding: '30px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No notifications</div>
                  ) : state.notifications.map(n => (
                    <div
                      key={n.id}
                      onClick={() => { onMarkNotificationRead(n.id); setNotifOpen(false); if (n.linkPage) onNavigate(n.linkPage, n.linkId); }}
                      style={{
                        padding: '12px 16px', display: 'flex', gap: 10, cursor: 'pointer',
                        background: n.read ? 'transparent' : 'rgba(59,130,246,0.05)',
                        borderBottom: '1px solid var(--border)'
                      }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = n.read ? 'transparent' : 'rgba(59,130,246,0.05)'}
                    >
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {notifIcon(n.type)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: n.read ? 400 : 500, color: 'var(--text)' }}>{n.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{n.message}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 4 }}>{n.time.split(' ')[1]}</div>
                      </div>
                      {!n.read && <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--blue)', flexShrink: 0, marginTop: 6 }} />}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 7, display: 'flex' }}>
            <HelpCircle size={16} />
          </button>

          {/* Profile */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: profileOpen ? 'var(--bg-card)' : 'transparent',
                border: '1px solid transparent', borderColor: profileOpen ? 'var(--border)' : 'transparent',
                borderRadius: 7, padding: '5px 10px', cursor: 'pointer'
              }}
            >
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, var(--blue) 0%, var(--violet) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={14} color="white" />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text)' }}>
                  {session?.userId ? 'Logged In User' : 'User'}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  {session?.roleName || 'Role'}
                </div>
              </div>
            </button>
            {profileOpen && (
              <div style={{
                position: 'absolute', right: 0, top: '100%', marginTop: 8,
                width: 180, background: 'var(--bg-card)', border: '1px solid var(--border-medium)',
                borderRadius: '6px', boxShadow: '0 16px 32px rgba(0,0,0,0.4)', zIndex: 100, overflow: 'hidden'
              }}>
                {[{ label: 'Profile', page: 'profile' as Page }, { label: 'Settings', page: 'settings' as Page }].map(item => (
                  <button key={item.label} onClick={() => { onNavigate(item.page); setProfileOpen(false); }} style={{ width: '100%', padding: '10px 14px', background: 'transparent', border: 'none', color: 'var(--text)', fontSize: 13, textAlign: 'left', cursor: 'pointer' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                  >{item.label}</button>
                ))}
                
                <div style={{ borderTop: '1px solid var(--border-medium)', margin: '4px 0' }} />
                
                <button onClick={async () => {
                  await window.api.auth.lock();
                  window.location.reload();
                }} style={{ width: '100%', padding: '10px 14px', background: 'transparent', border: 'none', color: 'var(--text)', fontSize: 13, textAlign: 'left', cursor: 'pointer' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                >Lock Application</button>
                
                <button onClick={async () => {
                  await window.api.auth.logout();
                  window.location.reload();
                }} style={{ width: '100%', padding: '10px 14px', background: 'transparent', border: 'none', color: 'var(--red)', fontSize: 13, textAlign: 'left', cursor: 'pointer' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                >Logout</button>
              </div>
            )}
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          {children}
        </main>
      </div>

      {/* Toast notifications */}
      <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1000, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {state.toasts.map(toast => (
          <div key={toast.id} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: toast.type === 'success' ? '#0d2b1a' : toast.type === 'error' ? '#2b0d0d' : 'var(--bg-elevated)',
            border: `1px solid ${toast.type === 'success' ? '#1a5c30' : toast.type === 'error' ? '#5c1a1a' : 'var(--border)'}`,
            borderRadius: '6px', padding: '12px 16px', minWidth: 280,
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
          }}>
            {toast.type === 'success' && <Check size={14} className="text-green-400" style={{ color: 'var(--green)', flexShrink: 0 }} />}
            {toast.type === 'error' && <AlertCircle size={14} style={{ color: 'var(--red)', flexShrink: 0 }} />}
            {toast.type === 'info' && <Info size={14} style={{ color: 'var(--blue)', flexShrink: 0 }} />}
            <span style={{ fontSize: 13, color: 'var(--text)', flex: 1 }}>{toast.message}</span>
            <button onClick={() => onDismissToast(toast.id)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2, display: 'flex' }}>
              <X size={12} />
            </button>
          </div>
        ))}
      </div>

      {/* Click outside to close dropdowns */}
      {(notifOpen || profileOpen) && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50 }} onClick={() => { setNotifOpen(false); setProfileOpen(false); }} />
      )}
    </div>
  );
}
