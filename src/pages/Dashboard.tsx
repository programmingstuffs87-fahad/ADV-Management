import { useState, useEffect, useCallback } from 'react';
import { Briefcase, CheckSquare, DollarSign, Users, Scale, ArrowRight, AlertCircle, Plus, RefreshCw, AlertTriangle, FileText, Calendar, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { AppState, Page } from '../types';
import { CreateClientModal } from '../components/CreateClientModal';
import { CreateCaseModal } from '../components/CreateCaseModal';

interface Props { state: AppState; onNavigate: (page: Page, id?: string) => void; }

import { formatCurrency } from '../utils/currency';

const formatDate = (d: string) => {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
};

export default function Dashboard({ state, onNavigate }: Props) {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [showClientModal, setShowClientModal] = useState(false);
  const [showCaseModal, setShowCaseModal] = useState(false);

  const loadMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await window.api.dashboard.getMetrics();
      if (res.success) {
        setMetrics(res.data);
      } else {
        setError(res.error || 'Failed to load metrics');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  if (loading) {
    return (
      <div style={{ padding: '40px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <div style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <RefreshCw size={16} className="animate-spin" /> Loading Enterprise Dashboard...
        </div>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div style={{ padding: '40px', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <AlertCircle size={48} style={{ color: 'var(--red)', margin: '0 auto 16px' }} />
        <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text)', marginBottom: '8px' }}>Unable to load dashboard</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>{error}</p>
        <button onClick={loadMetrics} className='btn-primary' style={{ padding: '8px 16px', background: 'var(--primary)', color: 'white', borderRadius: '6px', fontWeight: 500 }}>
          Retry Loading
        </button>
      </div>
    );
  }

  // Aggregate Attention Items
  const attentionItems = [
    ...(metrics.hearingsTodayList || []).map((h: any) => ({
      id: `h_${h.id}`,
      type: 'hearing',
      title: 'Hearing Today',
      subtitle: `${h.title} at ${h.time || 'TBD'}`,
      color: 'var(--red)',
      onClick: () => onNavigate('cases', h.caseId)
    })),
    ...(metrics.overdueTasksList || []).map((t: any) => ({
      id: `t_${t.id}`,
      type: 'task',
      title: 'Overdue Task',
      subtitle: `${t.title} (Due ${t.dueDate})`,
      color: 'var(--amber)',
      onClick: () => onNavigate('tasks')
    })),
    ...(metrics.overdueInvoicesList || []).map((inv: any) => ({
      id: `inv_${inv.id}`,
      type: 'invoice',
      title: 'Overdue Invoice',
      subtitle: `Invoice ${inv.invoiceNumber} - ${formatCurrency(inv.balanceDue)}`,
      color: 'var(--amber)',
      onClick: () => onNavigate('finance')
    })),
    ...(state.notifications.filter(n => !n.read).map(n => ({
      id: `notif_${n.id}`,
      type: 'notification',
      title: n.title,
      subtitle: n.message,
      color: n.type === 'deadline' || n.type === 'hearing' ? 'var(--red)' : 'var(--amber)',
      onClick: () => {
        window.api.notifications.markRead(n.id);
        if (n.linkPage) onNavigate(n.linkPage as any, n.linkId);
        else onNavigate('notifications');
      }
    })))
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#64748b', '#ef4444'];
  const formattedCasesByStatus = (metrics.charts?.casesByStatus || []).map((item: any, idx: number) => ({
    name: item.name,
    value: item.value,
    color: COLORS[idx % COLORS.length]
  }));

  const kpis = [
    { label: 'Active Cases', value: metrics.activeCases, icon: Briefcase, color: 'var(--primary)', bg: 'var(--primary-subtle)', onClick: () => onNavigate('cases') },
    { label: 'Active Clients', value: metrics.activeClients, icon: Users, color: 'var(--green)', bg: 'var(--green-subtle)', onClick: () => onNavigate('clients') },
    { label: "Today's Hearings", value: metrics.hearingsToday, icon: Scale, color: metrics.hearingsToday > 0 ? 'var(--red)' : 'var(--text-muted)', bg: metrics.hearingsToday > 0 ? 'var(--red-subtle)' : 'var(--bg-elevated)', onClick: () => onNavigate('hearings') },
    { label: 'Overdue Tasks', value: metrics.overdueTasks, icon: CheckSquare, color: metrics.overdueTasks > 0 ? 'var(--amber)' : 'var(--text-muted)', bg: metrics.overdueTasks > 0 ? 'var(--amber-subtle)' : 'var(--bg-elevated)', onClick: () => onNavigate('tasks') },
    { label: 'Outstanding Fees', value: formatCurrency(metrics.outstandingFees || 0), icon: DollarSign, color: 'var(--text)', bg: 'var(--bg-elevated)', large: true, onClick: () => onNavigate('finance') },
    { label: 'Attention Items', value: attentionItems.length, icon: AlertCircle, color: attentionItems.length > 0 ? 'var(--red)' : 'var(--text-muted)', bg: attentionItems.length > 0 ? 'var(--red-subtle)' : 'var(--bg-elevated)', onClick: () => {} }
  ];

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1400px', margin: '0 auto' }}>
      
      {/* Header & Quick Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>Command Center</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0', fontSize: '14px' }}>Enterprise Practice Overview</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => setShowClientModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', color: 'var(--text)' }}>
            <Users size={14} /> New Client
          </button>
          <button onClick={() => setShowCaseModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', color: 'var(--text)' }}>
            <Briefcase size={14} /> New Case
          </button>
          <button onClick={() => onNavigate('hearings')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', color: 'var(--text)' }}>
            <Scale size={14} /> Schedule Hearing
          </button>
          <button onClick={() => onNavigate('finance')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: 'var(--primary)', border: '1px solid var(--primary)', borderRadius: '6px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', color: 'white' }}>
            <DollarSign size={14} /> Create Invoice
          </button>
        </div>
      </div>

      {/* Row 1: Executive Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {kpis.map((card, i) => (
          <div key={i} onClick={card.onClick} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '16px', cursor: 'pointer', transition: 'transform 0.1s', display: 'flex', flexDirection: 'column' }}
               onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
               onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '6px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <card.icon size={18} style={{ color: card.color }} />
              </div>
              <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>{card.label}</div>
            </div>
            <div style={{ fontSize: card.large ? '20px' : '28px', fontWeight: 700, color: 'var(--text)', fontFamily: card.large ? 'var(--font-mono)' : 'inherit', marginTop: 'auto' }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Row 2: Attention Center & Hearings */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Attention Center */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', display: 'flex', flexDirection: 'column', height: '400px' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={16} style={{ color: 'var(--red)' }} />
              <span style={{ fontWeight: 600, fontSize: '15px' }}>Attention Center</span>
            </div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {attentionItems.length > 0 ? attentionItems.map(item => (
              <div key={item.id} onClick={item.onClick} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '14px' }}
                   onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-elevated)')}
                   onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>{item.title}</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>{item.subtitle}</div>
                </div>
                <ArrowRight size={16} color="var(--text-muted)" />
              </div>
            )) : (
              <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <CheckSquare size={36} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>You're all caught up!</div>
                <div style={{ fontSize: '13px' }}>No urgent items require your attention.</div>
              </div>
            )}
          </div>
        </div>

        {/* Today's & Upcoming Hearings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', height: '400px' }}>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Scale size={16} style={{ color: 'var(--primary)' }} />
              <span style={{ fontWeight: 600, fontSize: '15px' }}>Today's Hearings</span>
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {(metrics.hearingsTodayList || []).length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {(metrics.hearingsTodayList).map((h: any) => (
                    <div key={h.id} onClick={() => onNavigate('cases', h.caseId)} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                         onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-elevated)')}
                         onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>{h.time || 'Time TBD'}</span>
                        <span style={{ fontSize: '12px', padding: '2px 8px', background: 'var(--primary-subtle)', color: 'var(--primary)', borderRadius: '6px', fontWeight: 600 }}>{h.court || 'Court Not Specified'}</span>
                      </div>
                      <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '2px' }}>{h.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Status: {h.status}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '30px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: '13px' }}>No hearings scheduled for today.</div>
                </div>
              )}
            </div>
          </div>
          
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={16} style={{ color: 'var(--green)' }} />
              <span style={{ fontWeight: 600, fontSize: '15px' }}>Upcoming (Next 7 Days)</span>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px 20px' }}>
              {(metrics.upcomingHearingsList || []).length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(metrics.upcomingHearingsList).map((h: any) => (
                    <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text)' }}>{h.title}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{formatDate(h.date)} • {h.court || 'Court TBD'}</div>
                      </div>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--primary)' }}>{h.time || 'TBD'}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px 0' }}>
                  <div style={{ fontSize: '13px' }}>No hearings in the next 7 days.</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Financials, Cases, Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '40px' }}>
        
        {/* Financial Snapshot */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <DollarSign size={16} style={{ color: 'var(--green)' }} />
            <span style={{ fontWeight: 600, fontSize: '15px' }}>Financial Snapshot</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Collected Fees</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>{formatCurrency(metrics.collectedFees || 0)}</div>
            </div>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Outstanding Receivables</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--amber)', fontFamily: 'var(--font-mono)' }}>{formatCurrency(metrics.outstandingFees || 0)}</div>
            </div>
            <div style={{ paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Total Expenses</div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--red)', fontFamily: 'var(--font-mono)' }}>{formatCurrency(metrics.totalExpenses || 0)}</div>
            </div>
          </div>
        </div>

        {/* Case Overview */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '20px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Briefcase size={16} style={{ color: 'var(--primary)' }} />
            <span style={{ fontWeight: 600, fontSize: '15px' }}>Case Overview</span>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {formattedCasesByStatus.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={formattedCasesByStatus} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="value">
                      {formattedCasesByStatus.map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#111d2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', fontSize: 12, color: '#e8f0fe' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '12px', flexWrap: 'wrap' }}>
                  {formattedCasesByStatus.map((d: any, i: number) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: d.color }} />
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{d.name}: {d.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                <Briefcase size={32} style={{ margin: '0 auto 12px', opacity: 0.2 }} />
                <div style={{ fontSize: '13px' }}>No cases created yet</div>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', display: 'flex', flexDirection: 'column', height: '280px' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={16} style={{ color: 'var(--text)' }} />
            <span style={{ fontWeight: 600, fontSize: '15px' }}>Firm Activity</span>
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {(metrics.activityFeed || []).length > 0 ? (
              (metrics.activityFeed).map((item: any) => (
                <div key={item.id} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ padding: '6px', background: 'var(--bg-elevated)', borderRadius: '6px', color: 'var(--text-muted)' }}>
                    {item.type === 'audit' ? <RefreshCw size={14} /> : item.type === 'hearing' ? <Scale size={14} /> : <FileText size={14} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', color: 'var(--text)', textTransform: 'capitalize', fontWeight: 500 }}>{item.title}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{new Date(item.date).toLocaleString()}</div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '13px' }}>No recent activity found.</div>
              </div>
            )}
          </div>
        </div>

      </div>

      {showClientModal && <CreateClientModal onClose={() => setShowClientModal(false)} onSaved={() => { setShowClientModal(false); loadMetrics(); }} />}
      {showCaseModal && <CreateCaseModal onClose={() => setShowCaseModal(false)} onSaved={() => { setShowCaseModal(false); loadMetrics(); }} />}
    </div>
  );
}
