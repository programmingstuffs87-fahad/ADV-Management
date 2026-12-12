import { useState, useEffect } from 'react';
import { Bell, Check, Clock, AlertCircle, Info, CheckCircle2, Trash2, ArrowRight } from 'lucide-react';
import type { AppState, Page, Notification } from '../types';

interface Props {
  state: AppState;
  onNavigate: (page: Page, id?: string) => void;
}

export default function Notifications({ state, onNavigate }: Props) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'high'>('all');
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await window.api.notifications.list();
      if (res.success) setNotifications(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id: string) => {
    await window.api.notifications.markRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleMarkAllRead = async () => {
    await window.api.notifications.markAllRead();
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'high') return n.type === 'deadline' || n.type === 'hearing'; // Consider deadline/hearing as high priority
    return true;
  });

  const notifIcon = (type: string) => {
    if (type === 'payment') return <Check size={18} className="text-green-400" />;
    if (type === 'deadline') return <AlertCircle size={18} className="text-amber-400" />;
    if (type === 'hearing') return <Clock size={18} className="text-blue-400" />;
    return <Info size={18} className="text-violet-400" />;
  };

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
            Notification Center
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Stay updated on your tasks, hearings, and deadlines.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleMarkAllRead} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, padding: '8px 14px', cursor: 'pointer', fontSize: 13, color: 'var(--text)' }}>
            <CheckCircle2 size={14} /> Mark All Read
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['all', 'unread', 'high'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            style={{
              padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer',
              background: filter === f ? 'var(--blue)' : 'var(--bg-elevated)',
              color: filter === f ? '#fff' : 'var(--text)',
              border: filter === f ? '1px solid var(--blue)' : '1px solid var(--border)',
            }}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading notifications...</div>
        ) : filteredNotifications.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Bell size={32} style={{ opacity: 0.2, margin: '0 auto 12px' }} />
            No notifications found.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {filteredNotifications.map(n => (
              <div
                key={n.id}
                style={{
                  padding: '16px 20px', display: 'flex', gap: 16, borderBottom: '1px solid var(--border)',
                  background: n.read ? 'transparent' : 'rgba(59,130,246,0.03)',
                  transition: 'background 0.2s', cursor: 'pointer'
                }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = n.read ? 'transparent' : 'rgba(59,130,246,0.03)'}
                onClick={() => {
                  if (!n.read) handleMarkRead(n.id);
                  if (n.linkPage) onNavigate(n.linkPage, n.linkId);
                }}
              >
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1px solid var(--border-medium)' }}>
                  {notifIcon(n.type)}
                </div>
                
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                    <div style={{ fontSize: 14, fontWeight: n.read ? 500 : 600, color: 'var(--text)' }}>
                      {n.title}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-faint)' }}>{n.time}</div>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
                    {n.message}
                  </div>
                  
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    {n.linkPage && (
                      <span style={{ fontSize: 12, color: 'var(--blue)', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 500 }}>
                        View Details <ArrowRight size={12} />
                      </span>
                    )}
                    {!n.read && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleMarkRead(n.id); }}
                        style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: 12, cursor: 'pointer', padding: 0, fontWeight: 500 }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'var(--text)'}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'}
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
                {!n.read && (
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--blue)', flexShrink: 0, marginTop: 6 }} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
