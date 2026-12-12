import { useState, useEffect } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import type { AppState, Page } from '../types';

interface Props { state: AppState; onNavigate: (page: Page, id?: string) => void; }

export default function AuditLogs({ state }: Props) {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 20;

  const [filters, setFilters] = useState({
    user: '',
    action: '',
    entity: '',
    date: ''
  });

  const fetchLogs = () => {
    setLoading(true);
    window.api.audit.list({ page, limit, ...filters }).then(res => {
      if (res.success) {
        setLogs(res.data || []);
        setTotal(res.total || 0);
      }
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchLogs();
  }, [page, filters]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div style={{ padding: '28px 32px' }}>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Audit Logs</h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>System activity and access records</p>
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 150 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              placeholder="User..." 
              value={filters.user} 
              onChange={e => setFilters({...filters, user: e.target.value})}
              style={{ width: '100%', padding: '8px 12px 8px 30px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, fontSize: 13 }}
            />
          </div>
          <div style={{ position: 'relative', flex: 1, minWidth: 150 }}>
            <Filter size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <select 
              value={filters.action}
              onChange={e => setFilters({...filters, action: e.target.value})}
              style={{ width: '100%', padding: '8px 12px 8px 30px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, fontSize: 13 }}
            >
              <option value="">All Actions</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="delete">Delete</option>
              <option value="login">Login</option>
            </select>
          </div>
          <div style={{ position: 'relative', flex: 1, minWidth: 150 }}>
            <Filter size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <select 
              value={filters.entity}
              onChange={e => setFilters({...filters, entity: e.target.value})}
              style={{ width: '100%', padding: '8px 12px 8px 30px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, fontSize: 13 }}
            >
              <option value="">All Entities</option>
              <option value="case">Case</option>
              <option value="client">Client</option>
              <option value="document">Document</option>
              <option value="user">User</option>
            </select>
          </div>
          <input 
            type="date" 
            value={filters.date}
            onChange={e => setFilters({...filters, date: e.target.value})}
            style={{ padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 6, fontSize: 13 }}
          />
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr className='table-tr' style={{ borderBottom: '1px solid var(--border)' }}>
              <th className='table-th' style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>Timestamp</th>
              <th className='table-th' style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>User</th>
              <th className='table-th' style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>Action</th>
              <th className='table-th' style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>Entity</th>
              <th className='table-th' style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>Details</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: 20, textAlign: 'center' }}>Loading...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: 20, textAlign: 'center' }}>No audit logs found</td></tr>
            ) : (
              logs.map(log => (
                <tr key={log.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text)' }}>{new Date(log.timestamp).toLocaleString()}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text)' }}>{log.userName || log.userId}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text)', textTransform: 'capitalize' }}>
                    <span style={{ padding: '2px 8px', background: 'var(--bg-elevated)', borderRadius: 4, border: '1px solid var(--border-medium)' }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text)', textTransform: 'capitalize' }}>{log.entity}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-muted)' }}>{log.details}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} entries
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button 
              disabled={page === 1} 
              onClick={() => setPage(p => p - 1)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.5 : 1 }}
            >
              <ChevronLeft size={16} />
            </button>
            <button 
              disabled={page >= totalPages} 
              onClick={() => setPage(p => p + 1)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, cursor: page >= totalPages ? 'not-allowed' : 'pointer', opacity: page >= totalPages ? 0.5 : 1 }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
