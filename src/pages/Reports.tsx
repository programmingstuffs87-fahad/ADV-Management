import React, { useState } from 'react';
import { 
  Download, Printer, FileText, Users, Briefcase, Calendar, 
  CheckSquare, File, DollarSign, UserCheck, ShieldAlert,
  Search, RefreshCw, AlertCircle
} from 'lucide-react';
import type { AppState, Page } from '../types';

interface Props { state: AppState; onNavigate: (page: Page, id?: string) => void; }

const CATEGORIES = [
  { id: 'client', label: 'Client', icon: Users, reports: ['Client Directory', 'Inactive Clients'] },
  { id: 'case', label: 'Case', icon: Briefcase, reports: ['Active Cases', 'Closed Cases', 'Cases by Type'] },
  { id: 'hearing', label: 'Hearing', icon: Calendar, reports: ['Upcoming Hearings', 'Adjourned Hearings'] },
  { id: 'task', label: 'Task', icon: CheckSquare, reports: ['Pending Tasks', 'Overdue Tasks'] },
  { id: 'document', label: 'Document', icon: File, reports: ['Recent Documents', 'Archived Documents'] },
  { id: 'finance', label: 'Finance', icon: DollarSign, reports: ['Overdue Invoices', 'Monthly Revenue', 'Expense Report'] },
  { id: 'staff', label: 'Staff', icon: UserCheck, reports: ['Staff Workload', 'Staff Performance'] },
  { id: 'audit', label: 'Audit', icon: ShieldAlert, reports: ['Activity Log', 'Login History'] },
];

export default function Reports({ state }: Props) {
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);
  const [selectedReport, setSelectedReport] = useState(CATEGORIES[0].reports[0]);
  
  const [filters, setFilters] = useState({ dateFrom: '', dateTo: '', status: '', search: '' });
  const [data, setData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCategorySelect = (cat: typeof CATEGORIES[0]) => {
    setSelectedCategory(cat);
    setSelectedReport(cat.reports[0]);
    setData(null);
    setError(null);
  };

  const handlePreview = async () => {
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await window.api.reports.getReportData(selectedCategory.id, selectedReport, filters);
      if (res.success) {
        setData(res.data);
      } else {
        setError(res.error || 'Failed to fetch report data.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'pdf' | 'csv' | 'excel' | 'print') => {
    try {
      const res = await window.api.reports.exportReport(selectedCategory.id, selectedReport, format, filters);
      if (res.success) {
        // We'll rely on the global toasts handling. 
        // In this codebase, if there isn't a direct way to trigger toasts,
        // we'll dispatch a custom event that App.tsx might listen to, 
        // or just use alert for fallback. Let's see if we have access to a toast dispatcher.
        const event = new CustomEvent('show-toast', { detail: { message: `Report exported successfully as ${format.toUpperCase()}`, type: 'success' } });
        window.dispatchEvent(event);
      } else {
        const event = new CustomEvent('show-toast', { detail: { message: res.error || 'Export failed', type: 'error' } });
        window.dispatchEvent(event);
      }
    } catch (err: any) {
      const event = new CustomEvent('show-toast', { detail: { message: err.message || 'Export error', type: 'error' } });
      window.dispatchEvent(event);
    }
  };

  const columns = data && data.length > 0 ? Object.keys(data[0]) : [];

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Sidebar */}
      <div style={{ width: 250, borderRight: '1px solid var(--border)', background: 'var(--bg-card)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '24px 20px', borderBottom: '1px solid var(--border)' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={20} style={{ color: 'var(--blue)' }} />
            Report Center
          </h1>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 0' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => handleCategorySelect(cat)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px',
                background: selectedCategory.id === cat.id ? 'var(--bg-elevated)' : 'transparent',
                border: 'none', borderLeft: selectedCategory.id === cat.id ? '3px solid var(--blue)' : '3px solid transparent',
                color: selectedCategory.id === cat.id ? 'var(--blue)' : 'var(--text-muted)',
                cursor: 'pointer', textAlign: 'left', fontSize: 14, fontWeight: selectedCategory.id === cat.id ? 500 : 400
              }}
            >
              <cat.icon size={16} />
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-default)', overflow: 'hidden' }}>
        {/* Top bar with filters */}
        <div style={{ padding: 24, borderBottom: '1px solid var(--border)', background: 'var(--bg-card)' }}>
          <div style={{ display: 'flex', gap: 24, marginBottom: 20 }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Select Report</label>
              <select
                value={selectedReport}
                onChange={e => { setSelectedReport(e.target.value); setData(null); setError(null); }}
                style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-default)', color: 'var(--text)' }}
              >
                {selectedCategory.reports.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Date From</label>
              <input type="date" value={filters.dateFrom} onChange={e => setFilters({...filters, dateFrom: e.target.value})} style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-default)', color: 'var(--text)', colorScheme: 'dark' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Date To</label>
              <input type="date" value={filters.dateTo} onChange={e => setFilters({...filters, dateTo: e.target.value})} style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-default)', color: 'var(--text)', colorScheme: 'dark' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Status</label>
              <select value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})} style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-default)', color: 'var(--text)' }}>
                <option value="">All</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={handlePreview} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'var(--blue)', color: 'white', border: 'none', borderRadius: 6, cursor: loading ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 500 }}>
                {loading ? <RefreshCw size={14} className="spin" /> : <Search size={14} />}
                Preview Report
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => handleExport('pdf')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', cursor: 'pointer', fontSize: 13 }}><Download size={14} /> PDF</button>
              <button onClick={() => handleExport('csv')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', cursor: 'pointer', fontSize: 13 }}><Download size={14} /> CSV</button>
              <button onClick={() => handleExport('excel')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', cursor: 'pointer', fontSize: 13 }}><Download size={14} /> Excel</button>
              <button onClick={() => handleExport('print')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', cursor: 'pointer', fontSize: 13 }}><Printer size={14} /> Print</button>
            </div>
          </div>
        </div>

        {/* Data Table Area */}
        <div style={{ flex: 1, padding: 24, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {loading ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                <RefreshCw size={32} style={{ marginBottom: 12, opacity: 0.5, animation: 'spin 1s linear infinite' }} />
                Generating report preview...
                <style>{`
                  @keyframes spin { 100% { transform: rotate(360deg); } }
                `}</style>
              </div>
            ) : error ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
                <AlertCircle size={32} style={{ marginBottom: 12, opacity: 0.8 }} />
                {error}
              </div>
            ) : !data ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                <FileText size={48} style={{ marginBottom: 16, opacity: 0.2 }} />
                <p style={{ fontSize: 15, fontWeight: 500, color: 'var(--text)' }}>No Report Generated</p>
                <p style={{ fontSize: 13, marginTop: 4 }}>Select filters and click "Preview Report" to see data here.</p>
              </div>
            ) : data.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                <FileText size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
                No records found matching your filters.
              </div>
            ) : (
              <div style={{ flex: 1, overflow: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-elevated)', zIndex: 1 }}>
                    <tr>
                      {columns.map(col => (
                        <th key={col} style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                          {col.replace(/([A-Z])/g, ' $1').trim()}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                        {columns.map(col => (
                          <td key={col} style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }}>
                            {row[col] !== null && row[col] !== undefined ? String(row[col]) : '-'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
