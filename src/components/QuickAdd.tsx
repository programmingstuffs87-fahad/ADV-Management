import React, { useState, useEffect } from 'react';
import { X, Users, Briefcase, Scale, CheckSquare } from 'lucide-react';
import type { Client, Case, Hearing, Task, Page } from '../types';
import { CreateClientModal } from './CreateClientModal';
import { CreateCaseModal } from './CreateCaseModal';
import CreateHearingModal from './CreateHearingModal';

interface Props {
  onClose: () => void;
  onNavigate: (page: Page, id?: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

type Modal = 'client' | 'case' | 'hearing' | 'task' | null;

export default function QuickAdd({ onClose, onNavigate, onShowToast }: Props) {
  const [modal, setModal] = useState<Modal>(null);

  const ACTIONS = [
    { id: 'client' as Modal, label: 'New Client', icon: Users, color: 'var(--blue)' },
    { id: 'case' as Modal, label: 'New Case', icon: Briefcase, color: 'var(--violet)' },
    { id: 'hearing' as Modal, label: 'New Hearing', icon: Scale, color: 'var(--green)' },
    { id: 'task' as Modal, label: 'New Task', icon: CheckSquare, color: 'var(--amber)' },
  ];

  if (modal === 'client') {
    return <CreateClientModal onClose={onClose} onSaved={(id) => { onShowToast('Client added successfully', 'success'); if (id) onNavigate('client-profile', id); onClose(); }} />;
  }
  if (modal === 'case') {
    return <CreateCaseModal onClose={onClose} onSaved={(id) => { onShowToast('Case created successfully', 'success'); if (id) onNavigate('case-detail', id); onClose(); }} />;
  }
  if (modal === 'hearing') {
    return <CreateHearingModal onClose={onClose} onSave={(id) => { onShowToast('Hearing scheduled', 'success'); onClose(); }} />;
  }
  if (modal === 'task') {
    return <TaskModal onClose={onClose} onSave={(t) => { onShowToast('Task created', 'success'); onClose(); }} onShowToast={onShowToast} />;
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 400, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(2px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={onClose}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '6px', width: 300, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.5)' }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 600, fontSize: 14 }}>Quick Add</span>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', padding: 2 }}><X size={14} /></button>
        </div>
        <div style={{ padding: '8px 0' }}>
          {ACTIONS.map((a, i) => (
            <button
              key={i}
              onClick={() => { if (a.id) setModal(a.id); }}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: 'transparent', border: 'none', color: 'var(--text)', cursor: 'pointer', fontSize: 13 }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
            >
              <a.icon size={16} style={{ color: a.color }} />
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ModalShell({ title, onClose, onSave, children }: { title: string; onClose: () => void; onSave: () => void; children: React.ReactNode }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 500, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '6px', width: '100%', maxWidth: 520, maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 600, fontSize: 15 }}>{title}</span>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', padding: 2 }}><X size={16} /></button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {children}
        </div>
        <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={onSave} style={{ padding: '8px 18px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>Save</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)',
  borderRadius: 7, color: 'var(--text)', fontSize: 13
};

function TaskModal({ onClose, onSave, onShowToast }: { onClose: () => void; onSave: (t: Task) => void, onShowToast: (m: string, t: 'error') => void }) {
  const [title, setTitle] = useState(''); const [caseId, setCaseId] = useState(''); const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState(''); const [priority, setPriority] = useState<Task['priority']>('medium'); const [category, setCategory] = useState<Task['category']>('court');
  const [loading, setLoading] = useState(false);
  const [dbCases, setDbCases] = useState<Case[]>([]);
  const [dbUsers, setDbUsers] = useState<any[]>([]);

  useEffect(() => {
    window.api.cases.list().then((res: any) => {
      if (res.success) setDbCases(res.data);
    });
    window.api.auth.listUsers().then((res: any) => {
      if (res.success) {
        setDbUsers(res.data);
        if (res.data.length > 0) setAssigneeId(res.data[0].id);
      }
    });
  }, []);

  const save = async () => {
    if (!title.trim()) return;
    setLoading(true);
    try {
      const res = await window.api.tasks.create({
        title, caseId: caseId || undefined, assignedUserId: assigneeId || undefined,
        dueDate: dueDate || undefined, priority, status: 'todo', category, description: ''
      });
      if (res.success) {
        onSave(res.data);
      } else {
        onShowToast(res.error || 'Failed to create task', 'error');
      }
    } catch (err: any) {
      onShowToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };
  return (
    <ModalShell title="New Task" onClose={onClose} onSave={save}>
      <Field label="Task Title *"><input value={title} onChange={e => setTitle(e.target.value)} placeholder="Describe the task..." style={inputStyle} /></Field>
      <Field label="Related Case">
        <select value={caseId} onChange={e => setCaseId(e.target.value)} style={inputStyle}>
          <option value="">No specific case</option>
          {dbCases.map(c => <option key={c.id} value={c.id}>{c.caseNumber} - {c.clientName}</option>)}
        </select>
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Field label="Priority">
          <select value={priority} onChange={e => setPriority(e.target.value as Task['priority'])} style={inputStyle}>
            <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
          </select>
        </Field>
        <Field label="Category">
          <select value={category} onChange={e => setCategory(e.target.value as Task['category'])} style={inputStyle}>
            {['court','client','document','filing','follow-up','internal'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Due Date"><input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} style={inputStyle} /></Field>
        <Field label="Assignee">
          <select value={assigneeId} onChange={e => setAssigneeId(e.target.value)} style={inputStyle}>
            {dbUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
      </div>
    </ModalShell>
  );
}
