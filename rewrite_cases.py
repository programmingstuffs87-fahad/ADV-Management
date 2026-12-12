import sys

content = """import React, { useState, useEffect, useCallback } from 'react';
import { Search, Plus, Briefcase, FileText, CheckCircle, Clock, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle, Building, User } from 'lucide-react';
import type { Page } from '../types';

interface CasesProps {
  onNavigate: (page: Page, id?: string) => void;
}

export default function Cases({ onNavigate }: CasesProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'pending' | 'closed' | 'archived'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  
  // Pagination State
  const [page, setPage] = useState(1);
  const [pageSize] = useState(25);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  
  const [cases, setCases] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, pending: 0, closed: 0, archived: 0, highPriority: 0 });
  const [loading, setLoading] = useState(true);

  // Use debounce for search
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset to page 1 on new search
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  // Reset to page 1 on filter change
  useEffect(() => {
    setPage(1);
  }, [filter, typeFilter, priorityFilter]);

  const loadCases = useCallback(async () => {
    setLoading(true);
    try {
      const offset = (page - 1) * pageSize;
      const response = await (window as any).api.cases.list({ 
        search: debouncedSearch, 
        status: filter === 'all' ? undefined : filter,
        caseType: typeFilter === 'all' ? undefined : typeFilter,
        priority: priorityFilter === 'all' ? undefined : priorityFilter,
        limit: pageSize, 
        offset 
      });
      
      if (response && response.data) {
        setCases(response.data);
        setTotal(response.total || 0);
        setTotalPages(response.totalPages || 1);
      }
      
      const sResponse = await window.api.cases.stats();
      if (sResponse && sResponse.success) {
        setStats(sResponse.data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [debouncedSearch, filter, typeFilter, priorityFilter, page, pageSize]);

  useEffect(() => {
    loadCases();
  }, [loadCases]);

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1400px', margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexShrink: 0 }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>Case Directory</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0', fontSize: '14px' }}>Manage and track all legal matters</p>
        </div>
        <button 
          onClick={() => onNavigate('new-case')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 500, cursor: 'pointer' }}
        >
          <Plus size={16} /> Add Case
        </button>
      </div>

      {/* KPI Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px', flexShrink: 0 }}>
        {[
          { label: 'Total Cases', value: stats.total, icon: Briefcase, color: 'var(--blue)', bg: 'var(--blue-subtle)' },
          { label: 'Active', value: stats.active, icon: CheckCircle, color: 'var(--green)', bg: 'var(--green-subtle)' },
          { label: 'Pending', value: stats.pending, icon: Clock, color: 'var(--amber)', bg: 'var(--amber-subtle)' },
          { label: 'High Priority', value: stats.highPriority, icon: AlertCircle, color: 'var(--red)', bg: 'var(--red-subtle)' },
          { label: 'Closed/Archived', value: stats.closed + stats.archived, icon: Archive, color: 'var(--text-muted)', bg: 'var(--bg-elevated)' }
        ].map((stat, i) => (
          <div key={i} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: stat.bg, color: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
            placeholder="Search by Case Number, Title, Client, Court, Judge..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text)' }}
          />
        </div>
        <select 
          value={filter} 
          onChange={e => setFilter(e.target.value as any)}
          style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text)', outline: 'none' }}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="closed">Closed</option>
          <option value="archived">Archived</option>
        </select>
        <select 
          value={typeFilter} 
          onChange={e => setTypeFilter(e.target.value)}
          style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text)', outline: 'none', textTransform: 'capitalize' }}
        >
          <option value="all">All Case Types</option>
          {['criminal', 'civil', 'family', 'corporate', 'constitutional', 'property', 'tax'].map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select 
          value={priorityFilter} 
          onChange={e => setPriorityFilter(e.target.value as any)}
          style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text)', outline: 'none' }}
        >
          <option value="all">All Priorities</option>
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>
      </div>

      {/* Table Data */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', overflow: 'hidden', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <div style={{ overflow: 'auto', flex: 1 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: 'var(--bg-elevated)' }}>
              <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Case Details</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Client & Court</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Type & Priority</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Next Hearing</th>
              </tr>
            </thead>
            <tbody>
              {loading && cases.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading cases...</td></tr>
              ) : cases.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No cases found matching the current filters.</td></tr>
              ) : (
                cases.map(c => (
                  <tr 
                    key={c.id} 
                    onClick={() => onNavigate('case-detail', c.id)}
                    style={{ borderBottom: '1px solid var(--border-medium)', cursor: 'pointer', transition: 'background 0.1s' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-elevated)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ 
                          width: '36px', height: '36px', borderRadius: '8px', flexShrink: 0,
                          backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--blue)'
                        }}>
                          <FileText size={16} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: '14px', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{c.caseNumber}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', maxWidth: '200px' }}>
                      <div style={{ fontSize: '13px', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><User size={12} color="var(--text-muted)" /> {c.clientName}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><Building size={12} /> {c.court || 'No court'}</div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ display: 'inline-block', fontSize: '12px', textTransform: 'capitalize', color: 'var(--text)', background: 'var(--bg-elevated)', padding: '2px 8px', borderRadius: '4px', border: '1px solid var(--border)', marginBottom: '4px' }}>{c.caseType}</span>
                      <div style={{ fontSize: '11px', color: c.priority === 'high' ? 'var(--red)' : c.priority === 'low' ? 'var(--text-muted)' : 'var(--amber)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: c.priority === 'high' ? 600 : 400 }}>
                        <AlertCircle size={10} /> {c.priority?.toUpperCase()}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        display: 'inline-flex', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 600, textTransform: 'capitalize',
                        backgroundColor: c.status === 'active' ? 'var(--green-subtle)' : c.status === 'pending' ? 'var(--amber-subtle)' : c.status === 'closed' ? 'var(--bg-elevated)' : 'var(--border-medium)',
                        color: c.status === 'active' ? 'var(--green)' : c.status === 'pending' ? 'var(--amber)' : c.status === 'closed' ? 'var(--text-muted)' : 'var(--text-muted)'
                      }}>
                        {c.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {c.nextHearingDate ? (
                        <div style={{ fontSize: '13px', color: 'var(--text)', fontWeight: 500 }}>
                          {new Date(c.nextHearingDate).toLocaleDateString()}
                        </div>
                      ) : (
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Not scheduled</span>
                      )}
                      {c.pendingTasks > 0 && <div style={{ fontSize: '11px', color: 'var(--amber)', marginTop: '4px' }}>{c.pendingTasks} pending tasks</div>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-elevated)' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Showing <strong>{cases.length > 0 ? (page - 1) * pageSize + 1 : 0}</strong> to <strong>{Math.min(page * pageSize, total)}</strong> of <strong>{total}</strong> cases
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
    </div>
  );
}
"""

with open('frontend/src/pages/Cases.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Cases.tsx fully rewritten with enterprise pagination.")
