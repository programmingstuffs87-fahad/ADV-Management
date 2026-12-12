import sys

content = """import React, { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Plus, Users, Briefcase, DollarSign, Archive, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, FileText, Phone, Mail, MoreVertical } from 'lucide-react';
import type { Page, Client } from '../types';
import { CreateClientModal } from '../components/CreateClientModal';

interface ClientsProps {
  onNavigate: (page: Page, id?: string) => void;
}

const formatPKR = (n: number) => `PKR ${(n || 0).toLocaleString()}`;

export default function Clients({ onNavigate }: ClientsProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive' | 'archived' | 'individual' | 'corporate'>('all');
  const [sort, setSort] = useState<'name' | 'newest'>('newest');
  
  // Pagination State
  const [page, setPage] = useState(1);
  const [pageSize] = useState(25);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  
  const [clients, setClients] = useState<Client[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, corporate: 0, totalOutstanding: 0 });
  const [loading, setLoading] = useState(true);
  
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Use debounce for search
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset to page 1 on new search
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  // Reset to page 1 on filter/sort change
  useEffect(() => {
    setPage(1);
  }, [filter, sort]);

  const loadClients = useCallback(async () => {
    setLoading(true);
    try {
      const offset = (page - 1) * pageSize;
      const response = await (window as any).api.clients.list({ search: debouncedSearch, filter, sort, limit: pageSize, offset });
      if (response && response.data) {
        setClients(response.data);
        setTotal(response.total || 0);
        setTotalPages(response.totalPages || 1);
      }
      
      const sResponse = await window.api.clients.stats();
      if (sResponse && sResponse.success) {
        setStats(sResponse.data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [debouncedSearch, filter, sort, page, pageSize]);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const handleCreateSuccess = () => {
    setShowCreateModal(false);
    loadClients();
  };

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1400px', margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexShrink: 0 }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>Client Directory</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0', fontSize: '14px' }}>Manage individuals and corporate clients</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 500, cursor: 'pointer' }}
        >
          <Plus size={16} /> Add Client
        </button>
      </div>

      {/* KPI Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px', flexShrink: 0 }}>
        {[
          { label: 'Total Clients', value: stats.total, icon: Users, color: 'var(--blue)', bg: 'var(--blue-subtle)' },
          { label: 'Active Clients', value: stats.active, icon: CheckSquare, color: 'var(--green)', bg: 'var(--green-subtle)' },
          { label: 'Corporate Clients', value: stats.corporate, icon: Briefcase, color: 'var(--amber)', bg: 'var(--amber-subtle)' },
          { label: 'Outstanding Balance', value: formatPKR(stats.totalOutstanding), icon: DollarSign, color: 'var(--red)', bg: 'var(--red-subtle)' }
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
            placeholder="Search by name, CNIC, phone, or client number..." 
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
          <option value="all">All Statuses & Types</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive Only</option>
          <option value="archived">Archived</option>
          <option value="individual">Individuals Only</option>
          <option value="corporate">Corporate Only</option>
        </select>
        <select 
          value={sort} 
          onChange={e => setSort(e.target.value as any)}
          style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text)', outline: 'none' }}
        >
          <option value="newest">Sort by Newest</option>
          <option value="name">Sort by Name</option>
        </select>
      </div>

      {/* Table Data */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', overflow: 'hidden', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <div style={{ overflow: 'auto', flex: 1 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: 'var(--bg-elevated)' }}>
              <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Client Number & Name</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Contact Info</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Open Cases</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Outstanding Balance</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading && clients.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading clients...</td></tr>
              ) : clients.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No clients found matching the current filters.</td></tr>
              ) : (
                clients.map(client => (
                  <tr 
                    key={client.id} 
                    onClick={() => onNavigate('client-profile', client.id)}
                    style={{ borderBottom: '1px solid var(--border-medium)', cursor: 'pointer', transition: 'background 0.1s' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-elevated)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ 
                          width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                          backgroundColor: client.type === 'corporate' ? 'var(--amber-subtle)' : 'var(--blue-subtle)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', color: client.type === 'corporate' ? 'var(--amber)' : 'var(--blue)'
                        }}>
                          {client.type === 'corporate' ? <Briefcase size={16} /> : <Users size={16} />}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: '14px' }}>{client.name}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{client.clientNumber || 'Pending'}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {client.phone && <div style={{ fontSize: '13px', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '6px' }}><Phone size={12} color="var(--text-muted)" /> {client.phone}</div>}
                      {client.email && <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}><Mail size={12} /> {client.email}</div>}
                      {!client.phone && !client.email && <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No contact info</span>}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)' }}>{client.computedStats?.activeCases || 0}</span>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: '4px' }}>/ {client.computedStats?.totalCases || 0} total</span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: 600, color: (client.computedStats?.outstandingBalance || 0) > 0 ? 'var(--amber)' : 'var(--text)', fontFamily: 'var(--font-mono)' }}>
                        {formatPKR(client.computedStats?.outstandingBalance || 0)}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        display: 'inline-flex', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 600, textTransform: 'capitalize',
                        backgroundColor: client.status === 'active' ? 'var(--green-subtle)' : client.status === 'archived' ? 'var(--red-subtle)' : 'var(--bg-elevated)',
                        color: client.status === 'active' ? 'var(--green)' : client.status === 'archived' ? 'var(--red)' : 'var(--text-muted)'
                      }}>
                        {client.status}
                      </span>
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
            Showing <strong>{clients.length > 0 ? (page - 1) * pageSize + 1 : 0}</strong> to <strong>{Math.min(page * pageSize, total)}</strong> of <strong>{total}</strong> clients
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
      
      {showCreateModal && <CreateClientModal onClose={() => setShowCreateModal(false)} onSaved={handleCreateSuccess} />}
    </div>
  );
}
"""

with open('frontend/src/pages/Clients.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Clients.tsx fully rewritten with pagination support.")
