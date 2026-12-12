import React, { useState, useEffect, useCallback } from 'react';
import { Search, Plus, Scale, Clock, CheckCircle, RefreshCcw, AlertCircle, Building, Calendar, List, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, FileText, User, MessageSquare } from 'lucide-react';
import type { Page } from '../types';

interface Props {
  onNavigate: (page: Page, id?: string) => void;
}

import CreateHearingModal from '../components/CreateHearingModal';
import SendWhatsAppModal from '../components/SendWhatsAppModal';

export default function Hearings({ onNavigate }: Props) {
  const [showModal, setShowModal] = useState(false);
  const [whatsappHearing, setWhatsappHearing] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'today' | 'upcoming' | 'completed' | 'adjourned'>('upcoming');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  
  const [page, setPage] = useState(1);
  const [pageSize] = useState(25);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  
  const [hearings, setHearings] = useState<any[]>([]);
  const [stats, setStats] = useState({ today: 0, upcoming: 0, adjourned: 0, completed: 0, all: 0 });
  const [loading, setLoading] = useState(true);

  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [filter, typeFilter]);

  const loadHearings = useCallback(async () => {
    setLoading(true);
    try {
      const offset = (page - 1) * pageSize;
      
      let dateFrom = undefined;
      let dateTo = undefined;
      let status = undefined;
      
      const realToday = new Date();
      const pad = (n: number) => n.toString().padStart(2, '0');
      const todayStr = `${realToday.getFullYear()}-${pad(realToday.getMonth() + 1)}-${pad(realToday.getDate())}`;

      if (filter === 'today') {
        dateFrom = todayStr;
        dateTo = todayStr;
      } else if (filter === 'upcoming') {
        dateFrom = todayStr;
        status = 'scheduled';
      } else if (filter === 'completed') {
        status = 'completed';
      } else if (filter === 'adjourned') {
        status = 'adjourned';
      }

      const response = await (window as any).api.hearings.list({ 
        search: debouncedSearch, 
        status,
        hearingType: typeFilter === 'all' ? undefined : typeFilter,
        dateFrom,
        dateTo,
        limit: pageSize, 
        offset 
      });
      
      if (response && response.data) {
        setHearings(Array.isArray(response.data) ? response.data : []);
        setTotal(response.total || 0);
        setTotalPages(response.totalPages || 1);
      }
      
      // Load stats
      const sResponse = await (window as any).api.hearings.stats();
      if (sResponse && sResponse.success) {
        setStats(sResponse.data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [debouncedSearch, filter, typeFilter, page, pageSize]);

  useEffect(() => {
    loadHearings();
  }, [loadHearings]);

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1400px', margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexShrink: 0 }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>Hearings List</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0', fontSize: '14px' }}>Track and manage all upcoming and historical legal hearings</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={() => onNavigate('calendar')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: 'var(--bg-card)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '6px', fontWeight: 500, cursor: 'pointer' }}
          >
            <Calendar size={16} /> Calendar View
          </button>
          <button 
            onClick={() => setShowModal(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 500, cursor: 'pointer' }}
          >
            <Plus size={16} /> Schedule Hearing
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px', flexShrink: 0 }}>
        {[
          { label: 'Today', value: stats.today || 0, icon: AlertCircle, color: 'var(--red)', bg: 'var(--red-subtle)', filt: 'today' },
          { label: 'Upcoming', value: stats.upcoming || 0, icon: Clock, color: 'var(--blue)', bg: 'var(--blue-subtle)', filt: 'upcoming' },
          { label: 'Adjourned', value: stats.adjourned || 0, icon: RefreshCcw, color: 'var(--amber)', bg: 'var(--amber-subtle)', filt: 'adjourned' },
          { label: 'Completed', value: stats.completed || 0, icon: CheckCircle, color: 'var(--green)', bg: 'var(--green-subtle)', filt: 'completed' }
        ].map((stat, i) => (
          <div 
            key={i} 
            onClick={() => setFilter(stat.filt as any)}
            style={{ 
              background: filter === stat.filt ? 'var(--bg-elevated)' : 'var(--bg-card)', 
              border: filter === stat.filt ? `1px solid ${stat.color}` : '1px solid var(--border)', 
              borderRadius: '6px', padding: '16px', display: 'flex', alignItems: 'center', gap: '16px',
              cursor: 'pointer', transition: 'all 0.2s'
            }}
          >
            <div style={{ width: '48px', height: '48px', borderRadius: '6px', background: stat.bg, color: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <stat.icon size={24} />
            </div>
            <div>
              <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 500 }}>{stat.label}</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text)' }}>{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls & Search */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexShrink: 0 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search by Case, Client, Court, or Judge..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text)' }}
          />
        </div>
        <select 
          value={filter} 
          onChange={e => setFilter(e.target.value as any)}
          style={{ padding: '10px 16px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text)', outline: 'none' }}
        >
          <option value="all">All Dates & Statuses</option>
          <option value="today">Today Only</option>
          <option value="upcoming">Upcoming</option>
          <option value="adjourned">Adjourned</option>
          <option value="completed">Completed</option>
        </select>
        <select 
          value={typeFilter} 
          onChange={e => setTypeFilter(e.target.value)}
          style={{ padding: '10px 16px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text)', outline: 'none', textTransform: 'capitalize' }}
        >
          <option value="all">All Hearing Types</option>
          {['Initial Hearing', 'Preliminary Hearing', 'Arguments', 'Evidence', 'Cross Examination', 'Final Arguments', 'Judgment', 'Order', 'Bail', 'Remand', 'Mentioning', 'Other'].map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Table Data */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <div style={{ overflow: 'auto', flex: 1 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: 'var(--bg-elevated)' }}>
              <tr className='table-tr' style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>
                <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Date & Time</th>
                <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Case Details</th>
                <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Court & Judge</th>
                <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Type & Purpose</th>
                <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
                <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && hearings.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading hearings...</td></tr>
              ) : hearings.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No hearings found matching the current filters.</td></tr>
              ) : (
                hearings.map(h => {
                  const d = new Date(h.hearingDate);
                  const today = new Date();
                  const isPast = d < today && h.status === 'scheduled';
                  
                  return (
                    <tr 
                      key={h.id} 
                      onClick={() => onNavigate('case-detail', h.caseId)}
                      style={{ borderBottom: '1px solid var(--border-medium)', cursor: 'pointer', transition: 'background 0.1s' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-elevated)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: 600, color: isPast ? 'var(--red)' : 'var(--text)', fontSize: '13px' }}>
                          {d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                          <Clock size={12} /> {h.hearingTime || 'TBD'}
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: '13px', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.caseTitle}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{h.caseNumber} • {h.clientName}</div>
                      </td>
                      <td style={{ padding: '12px 16px', maxWidth: '200px' }}>
                        <div style={{ fontSize: '13px', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><Building size={12} /> {h.court || 'Unassigned'}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><User size={12} /> {h.judge || '-'}</div>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontSize: '13px', color: 'var(--text)' }}>{h.hearingType || 'Hearing'}</div>
                        {h.purpose && <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.purpose}</div>}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{
                          display: 'inline-flex', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 600, textTransform: 'capitalize',
                          backgroundColor: h.status === 'completed' ? 'var(--green-subtle)' : h.status === 'adjourned' ? 'var(--amber-subtle)' : h.status === 'cancelled' ? 'var(--bg-elevated)' : 'var(--blue-subtle)',
                          color: h.status === 'completed' ? 'var(--green)' : h.status === 'adjourned' ? 'var(--amber)' : h.status === 'cancelled' ? 'var(--text-muted)' : 'var(--blue)'
                        }}>
                          {h.status}
                        </span>
                        {h.status === 'adjourned' && h.adjournmentReason && (
                           <div style={{ fontSize: '10px', color: 'var(--amber)', marginTop: '4px', maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.adjournmentReason}</div>
                        )}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        {h.clientId && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); setWhatsappHearing(h); }}
                            style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px', color: '#25D366', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500, marginLeft: 'auto' }}
                          >
                            <MessageSquare size={14} /> WhatsApp
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-elevated)' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Showing <strong>{hearings.length > 0 ? (page - 1) * pageSize + 1 : 0}</strong> to <strong>{Math.min(page * pageSize, total)}</strong> of <strong>{total}</strong> hearings
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              disabled={page === 1} onClick={() => setPage(1)}
              style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: page === 1 ? 'var(--text-muted)' : 'var(--text)', cursor: page === 1 ? 'default' : 'pointer' }}
            >
              <ChevronsLeft size={16} />
            </button>
            <button 
              disabled={page === 1} onClick={() => setPage(p => p - 1)}
              style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: page === 1 ? 'var(--text-muted)' : 'var(--text)', cursor: page === 1 ? 'default' : 'pointer' }}
            >
              <ChevronLeft size={16} />
            </button>
            <div style={{ padding: '6px 12px', fontSize: '13px', fontWeight: 500, color: 'var(--text)' }}>
              Page {page} of {totalPages}
            </div>
            <button 
              disabled={page === totalPages || totalPages === 0} onClick={() => setPage(p => p + 1)}
              style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: (page === totalPages || totalPages === 0) ? 'var(--text-muted)' : 'var(--text)', cursor: (page === totalPages || totalPages === 0) ? 'default' : 'pointer' }}
            >
              <ChevronRight size={16} />
            </button>
            <button 
              disabled={page === totalPages || totalPages === 0} onClick={() => setPage(totalPages)}
              style={{ padding: '6px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: (page === totalPages || totalPages === 0) ? 'var(--text-muted)' : 'var(--text)', cursor: (page === totalPages || totalPages === 0) ? 'default' : 'pointer' }}
            >
              <ChevronsRight size={16} />
            </button>
          </div>
        </div>
      </div>
      {showModal && <CreateHearingModal onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); loadHearings(); }} />}
      {whatsappHearing && (
        <SendWhatsAppModal 
          onClose={() => setWhatsappHearing(null)}
          clientId={whatsappHearing.clientId}
          caseId={whatsappHearing.caseId}
        />
      )}
    </div>
  );
}
