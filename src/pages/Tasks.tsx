import React, { useState, useEffect } from 'react';
import { Search, CheckSquare, List, Clock, AlertCircle, Plus, Calendar as CalendarIcon, Edit, X, ChevronLeft, ChevronRight, User, Building } from 'lucide-react';
import type { AppState, Page, Task } from '../types';

interface Props { state: AppState; onNavigate: (page: Page, id?: string) => void; }

const priorityColor: Record<string, string> = { high: 'var(--red)', medium: 'var(--amber)', low: 'var(--green)' };
const statusColor: Record<string, string> = { pending: 'var(--amber)', in_progress: 'var(--blue)', completed: 'var(--green)', cancelled: 'var(--text-faint)' };

export default function Tasks({ state, onNavigate }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState<any>(null);
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  
  const [page, setPage] = useState(1);
  const [pageSize] = useState(25);
  
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [modalType, setModalType] = useState<'view' | 'edit' | 'add' | 'complete' | 'cancel' | 'deadline'>('view');
  const [formData, setFormData] = useState<any>({});

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await (window as any).api.tasks.list({
        search,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        priority: priorityFilter !== 'all' ? priorityFilter : undefined,
        type: typeFilter !== 'all' ? typeFilter : undefined,
        dateFilter: dateFilter !== 'all' ? dateFilter : undefined,
        limit: pageSize,
        offset: (page - 1) * pageSize
      });
      if (res.success) {
        setTasks(res.data);
        setTotal(res.total);
        setTotalPages(res.totalPages || Math.ceil(res.total / pageSize));
      }
      
      const statsRes = await (window as any).api.tasks.stats();
      if (statsRes.success) setStats(statsRes.data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchTasks();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [search, statusFilter, priorityFilter, typeFilter, dateFilter, page, state.quickAddOpen]);

  const handleAction = async (task: Task, action: string, data: any = {}) => {
    try {
      if (action === 'complete') {
        await (window as any).api.tasks.complete(task.id, { completionNote: data.reason });
      } else if (action === 'cancel') {
        await (window as any).api.tasks.update(task.id, { status: 'cancelled' });
      } else if (action === 'in_progress') {
        await (window as any).api.tasks.update(task.id, { status: 'in_progress' });
      } else if (action === 'deadline') {
        await (window as any).api.tasks.changeDeadline(task.id, { newDueDate: data.date, newDueTime: data.time, reason: data.reason });
      } else if (action === 'create') {
        await (window as any).api.tasks.create(data);
      } else if (action === 'update') {
        await (window as any).api.tasks.update(task.id, data);
      }
      setSelectedTask(null);
      fetchTasks();
    } catch (e) {
      console.error(e);
      alert('Operation failed');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '24px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexShrink: 0 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, color: 'var(--text)', margin: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
            <CheckSquare size={24} color="var(--blue)" />
            Task Management
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Enterprise work & deadline tracking</p>
        </div>
        <button onClick={() => { setSelectedTask(null); setModalType('add'); setFormData({ title: '', priority: 'medium', status: 'pending', dueDate: '' }); }} style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '6px', fontSize: 14, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <Plus size={16} /> New Task
        </button>
      </div>

      {stats && (
        <div style={{ padding: '0 32px 24px', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, flexShrink: 0 }}>
          {[
            { label: 'Due Today', val: stats.dueToday, color: 'var(--blue)', icon: Clock, f: 'dueToday' },
            { label: 'Overdue', val: stats.overdue, color: 'var(--red)', icon: AlertCircle, f: 'overdue' },
            { label: 'Upcoming', val: stats.upcoming, color: 'var(--text)', icon: CalendarIcon, f: 'upcoming' },
            { label: 'In Progress', val: stats.inProgress, color: 'var(--amber)', icon: List, f: 'in_progress' },
            { label: 'Completed', val: stats.completed, color: 'var(--green)', icon: CheckSquare, f: 'completed' },
          ].map(s => (
            <div key={s.label} onClick={() => { setDateFilter(s.f === 'in_progress' || s.f === 'completed' ? 'all' : s.f); setStatusFilter(s.f === 'in_progress' || s.f === 'completed' ? s.f : 'all'); setPage(1); }} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 40, height: 40, borderRadius: 20, background: `color-mix(in srgb, ${s.color} 15%, transparent)`, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <s.icon size={20} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--text)', lineHeight: 1 }}>{s.val}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, fontWeight: 500 }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ padding: '0 32px 16px', display: 'flex', gap: 12, flexShrink: 0 }}>
        <div style={{ position: 'relative', width: 240 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: 10, color: 'var(--text-muted)' }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search tasks..." style={{ width: '100%', padding: '8px 12px 8px 36px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text)', fontSize: 13 }} />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} style={{ padding: '8px 12px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text)', fontSize: 13 }}>
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select value={priorityFilter} onChange={e => { setPriorityFilter(e.target.value); setPage(1); }} style={{ padding: '8px 12px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text)', fontSize: 13 }}>
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1); }} style={{ padding: '8px 12px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text)', fontSize: 13 }}>
          <option value="all">All Types</option>
          {['court','client','document','filing','follow-up','internal'].map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
        </select>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '0 32px 32px' }}>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr className='table-tr' style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
                {['Task', 'Type', 'Due Date', 'Priority', 'Status', 'Assignee', 'Related To'].map(h => <th key={h} style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {loading && tasks.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading tasks...</td></tr>
              ) : tasks.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 60, textAlign: 'center' }}>
                  <CheckSquare size={32} color="var(--border-medium)" style={{ marginBottom: 16 }} />
                  <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>No tasks found matching your filters.</div>
                </td></tr>
              ) : tasks.map(t => {
                const isOverdue = t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'completed' && t.status !== 'cancelled';
                return (
                  <tr key={t.id} onClick={() => { setSelectedTask(t); setModalType('view'); }} style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer' }}>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{t.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{t.description || 'No description'}</div>
                    </td>
                    <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{t.taskType || '-'}</td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontSize: 13, color: isOverdue ? 'var(--red)' : 'var(--text)', fontWeight: isOverdue ? 600 : 400, display: 'flex', alignItems: 'center', gap: 6 }}>
                        {isOverdue && <AlertCircle size={12} />}
                        {t.dueDate || '-'}
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500, color: priorityColor[t.priority] }}>
                        <div style={{ width: 6, height: 6, borderRadius: 3, background: priorityColor[t.priority] }} />
                        <span style={{ textTransform: 'capitalize' }}>{t.priority}</span>
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: '6px', fontSize: 11, fontWeight: 600, background: `color-mix(in srgb, ${statusColor[t.status]} 15%, transparent)`, color: statusColor[t.status], textTransform: 'uppercase' }}>
                        {t.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text)' }}>{t.assignee || 'Unassigned'}</td>
                    <td style={{ padding: '14px 20px' }}>
                      {t.caseNumber && <div style={{ fontSize: 12, color: 'var(--blue)', fontWeight: 500 }} onClick={(e) => { e.stopPropagation(); onNavigate('cases', t.caseId); }}>{t.caseNumber}</div>}
                      {t.clientName && <div style={{ fontSize: 12, color: 'var(--text-muted)' }} onClick={(e) => { e.stopPropagation(); onNavigate('clients', t.clientId); }}>{t.clientName}</div>}
                      {!t.caseNumber && !t.clientName && <span style={{ color: 'var(--text-faint)' }}>-</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {totalPages > 1 && (
            <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-elevated)' }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total} entries</div>
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} style={{ padding: '6px 12px', border: '1px solid var(--border)', borderRadius: 6, background: 'var(--bg-card)', color: 'var(--text)', cursor: page === 1 ? 'default' : 'pointer', opacity: page === 1 ? 0.5 : 1 }}><ChevronLeft size={14} /></button>
                <div style={{ padding: '6px 12px', fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>Page {page} of {totalPages}</div>
                <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} style={{ padding: '6px 12px', border: '1px solid var(--border)', borderRadius: 6, background: 'var(--bg-card)', color: 'var(--text)', cursor: page === totalPages ? 'default' : 'pointer', opacity: page === totalPages ? 0.5 : 1 }}><ChevronRight size={14} /></button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Basic Task Action Modals overlay */}
      {selectedTask && modalType !== 'view' && modalType !== 'edit' && modalType !== 'add' && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'var(--bg-card)', padding: 24, borderRadius: '6px', width: 400, border: '1px solid var(--border)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: 16 }}>{modalType === 'complete' ? 'Complete Task' : modalType === 'deadline' ? 'Change Deadline' : 'Update Task'}</h3>
            {modalType === 'deadline' && (
              <>
                <input type="date" value={formData.date || ''} onChange={e => setFormData({ ...formData, date: e.target.value })} style={{ width: '100%', marginBottom: 12, padding: 8 }} />
                <input type="text" placeholder="Reason for deadline change..." value={formData.reason || ''} onChange={e => setFormData({ ...formData, reason: e.target.value })} style={{ width: '100%', marginBottom: 16, padding: 8 }} />
              </>
            )}
            {modalType === 'complete' && (
              <textarea placeholder="Completion notes..." value={formData.reason || ''} onChange={e => setFormData({ ...formData, reason: e.target.value })} style={{ width: '100%', marginBottom: 16, padding: 8, minHeight: 80 }} />
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button onClick={() => setModalType('view')} style={{ padding: '6px 16px' }}>Cancel</button>
              <button onClick={() => handleAction(selectedTask, modalType, formData)} style={{ padding: '6px 16px', background: 'var(--primary)', color: 'white' }}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Basic View Task Modal */}
      {selectedTask && modalType === 'view' && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 900, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'var(--bg-card)', padding: 32, borderRadius: '6px', width: 600, border: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <div>
                <h2 style={{ margin: '0 0 8px 0', fontSize: 20 }}>{selectedTask.title}</h2>
                <div style={{ display: 'flex', gap: 12, fontSize: 13, color: 'var(--text-muted)' }}>
                  <span>{selectedTask.taskType || 'Task'}</span>
                  <span>Due: {selectedTask.dueDate || 'No Date'}</span>
                </div>
              </div>
              <button onClick={() => setSelectedTask(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X /></button>
            </div>
            
            <p style={{ fontSize: 14, color: 'var(--text)', marginBottom: 24, lineHeight: 1.5 }}>{selectedTask.description || 'No description provided.'}</p>
            
            <div style={{ display: 'flex', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 20 }}>
              {selectedTask.status !== 'completed' && <button onClick={() => setModalType('complete')} style={{ padding: '8px 16px', background: 'var(--green-subtle)', color: 'var(--green)', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Complete</button>}
              <button onClick={() => setModalType('deadline')} style={{ padding: '8px 16px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer' }}>Change Deadline</button>
              {selectedTask.status === 'pending' && <button onClick={() => handleAction(selectedTask, 'in_progress')} style={{ padding: '8px 16px', background: 'var(--blue-subtle)', color: 'var(--blue)', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Mark In Progress</button>}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
