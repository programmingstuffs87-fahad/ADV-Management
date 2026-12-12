import { useState, useEffect } from 'react';
import { ArrowLeft, Edit, Plus, FileText, CheckSquare, Scale, User, Building, Calendar, Clock, ChevronRight, Download, Trash, Activity, MessageSquare } from 'lucide-react';
import type { AppState, Page, Case, Hearing, Document, Task, Payment, CaseParty, CaseNote, CaseTimelineEntry } from '../types';
import SendWhatsAppModal from '../components/SendWhatsAppModal';
import HearingActionModal from '../components/HearingActionModal';

import { formatCurrency } from '../utils/currency';

interface Props { state: AppState; onNavigate: (page: Page, id?: string) => void; caseId: string; }

type Tab = 'overview' | 'parties' | 'court-judge' | 'hearings' | 'tasks' | 'documents' | 'financials' | 'notes' | 'timeline';

const statusColor: Record<string, string> = { active: 'var(--green)', pending: 'var(--amber)', won: 'var(--blue)', closed: 'var(--text-muted)', archived: 'var(--border-medium)', adjourned: 'var(--violet)' };
const typeColor: Record<string, string> = { criminal: '#ef4444', civil: '#3b82f6', family: '#ec4899', corporate: '#f59e0b', constitutional: '#7c3aed', property: '#10b981', tax: '#06b6d4' };
const priorityColor: Record<string, string> = { high: 'var(--red)', medium: 'var(--amber)', low: 'var(--green)' };

export default function CaseDetail({ state, onNavigate, caseId }: Props) {
  const [tab, setTab] = useState<Tab>('overview');

  const [c, setCase] = useState<Case | null>(null);
  const [loading, setLoading] = useState(true);

  const [hearings, setHearings] = useState<Hearing[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [docs, setDocs] = useState<Document[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [parties, setParties] = useState<CaseParty[]>([]);
  const [notes, setNotes] = useState<CaseNote[]>([]);
  const [timeline, setTimeline] = useState<CaseTimelineEntry[]>([]);

  const [courts, setCourts] = useState<any[]>([]);
  const [judges, setJudges] = useState<any[]>([]);

  const [editing, setEditing] = useState(false);
  const [statusModal, setStatusModal] = useState(false);
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);

  useEffect(() => {
    fetchData();
    window.api.courts.list().then(res => { if (res.success) setCourts(res.data); });
    window.api.judges.list().then(res => { if (res.success) setJudges(res.data); });
  }, [caseId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const caseRes = await window.api.cases.get(caseId);
      if (caseRes.success) setCase(caseRes.data);

      window.api.hearings.list({ caseId }).then(res => { if (res.success) setHearings(res.data); });
      window.api.tasks.list({ caseId }).then(res => { if (res.success) setTasks(res.data); });
      window.api.documents.list({ caseId }).then(res => { if (res.success) setDocs(res.data); });
      window.api.finance.listPayments({ caseId }).then(res => { if (res.success) setPayments(res.data); });
      window.api.finance.listInvoices({ caseId }).then(res => { if (res.success) setInvoices(res.data); });
      
      if (window.api.caseParties && window.api.caseParties.listByCase) {
        window.api.caseParties.listByCase(caseId).then((res: any) => { if (res.success) setParties(res.data); });
      } else if (window.api.cases.getParties) {
        window.api.cases.getParties(caseId).then((res: any) => { if (res.success) setParties(res.data); });
      }
      if (window.api.cases.getNotes) {
        window.api.cases.getNotes(caseId).then((res: any) => { if (res.success) setNotes(res.data); });
      }
      if (window.api.timeline && window.api.timeline.getCaseTimeline) {
        window.api.timeline.getCaseTimeline(caseId).then((res: any) => { if (res.success) setTimeline(res.data); });
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleUpdate = async (data: Partial<Case>) => {
    try {
      const res = await window.api.cases.update(caseId, data);
      if (res.success) {
        setCase(prev => prev ? { ...prev, ...data } : null);
        setEditing(false);
        setStatusModal(false);
      } else {
        alert(res.error || 'Failed to update case');
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleStatusChange = async (newStatus: string, reason: string) => {
    await handleUpdate({ status: newStatus as any, statusReason: reason });
  };

  if (loading) return <div style={{ padding: 32, color: 'var(--text-muted)' }}>Loading case workspace...</div>;
  if (!c) return <div style={{ padding: 32, color: 'var(--text-muted)' }}>Case not found</div>;

  const TABS: Tab[] = ['overview', 'parties', 'court-judge', 'hearings', 'timeline', 'tasks', 'documents', 'financials', 'notes'];
  const tabLabel: Record<Tab, string> = { overview: 'Overview', parties: 'Parties', 'court-judge': 'Court/Judge', hearings: 'Hearings', timeline: 'Timeline', tasks: 'Tasks', documents: 'Documents', financials: 'Financials', notes: 'Notes' };

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1400, margin: '0 auto' }}>
      {/* Back button */}
      <button onClick={() => onNavigate('cases')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13, marginBottom: 20, padding: 0 }}>
        <ArrowLeft size={14} /> Back to Cases
      </button>

      {/* Header Workspace */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '24px', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--blue-light)', background: 'var(--blue-subtle)', padding: '4px 12px', borderRadius: 6 }}>{c.caseNumber}</span>
              <span style={{ fontSize: 12, padding: '4px 12px', borderRadius: '6px', background: statusColor[c.status] + '20', color: statusColor[c.status], textTransform: 'capitalize', fontWeight: 600 }}>{c.status}</span>
              <span style={{ fontSize: 12, padding: '4px 12px', borderRadius: '6px', background: (typeColor[(c.caseType || c.type || '') as string] || '#7c8ea6') + '20', color: typeColor[(c.caseType || c.type || '') as string] || '#7c8ea6', textTransform: 'capitalize' }}>{c.caseType || c.type}</span>
              <span style={{ fontSize: 12, padding: '4px 12px', borderRadius: '6px', background: priorityColor[c.priority] + '20', color: priorityColor[c.priority], textTransform: 'capitalize' }}>{c.priority} Priority</span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>{c.title}</h1>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>{c.description || 'No description provided.'}</p>
          </div>
          
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end', minWidth: 280 }}>
            <button onClick={() => onNavigate('ai-assistant', `case:${c.id}`)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'var(--violet-subtle)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 7, color: 'var(--violet)', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
              <Activity size={14} /> Ask AI
            </button>
            <button onClick={() => setWhatsappModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#25D366', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
              <MessageSquare size={14} /> Send WhatsApp
            </button>
            <button onClick={() => setStatusModal(true)} style={{ padding: '8px 16px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text)', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
              Change Status
            </button>
            <button onClick={() => setEditing(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
              <Edit size={14} /> Edit Case
            </button>
          </div>

        </div>

        {/* Stats Bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
          {[
            { label: 'Total Hearings', value: hearings.length, color: 'var(--text)' },
            { label: 'Pending Tasks', value: tasks.filter(t=>t.status!=='completed').length, color: 'var(--amber)' },
            { label: 'Documents', value: docs.length, color: 'var(--violet)' },
            { label: 'Total Billed', value: formatCurrency(payments.reduce((s,p)=>s+p.amount,0)), color: 'var(--text)' },
            { label: 'Outstanding', value: formatCurrency(c.computedStats?.outstandingBalance || 0), color: 'var(--red)' }
          ].map((s, i) => (
            <div key={i} style={{ padding: '12px 16px', background: 'var(--bg-elevated)', borderRadius: '6px' }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: s.color, fontFamily: s.label.includes('Total') || s.label.includes('Outstanding') ? 'var(--font-mono)' : 'inherit' }}>{s.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: 6, marginBottom: 20, overflowX: 'auto' }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: '8px 18px', borderRadius: 6, border: 'none', background: tab === t ? 'var(--bg-elevated)' : 'transparent', color: tab === t ? 'var(--text)' : 'var(--text-muted)', cursor: 'pointer', fontSize: 13, fontWeight: tab === t ? 600 : 500, whiteSpace: 'nowrap' }}>
            {tabLabel[t]}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '24px' }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>Court Information</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {[
                  { label: 'Court', value: c.court, icon: Building },
                  { label: 'Room/Bench', value: c.courtRoom || c.bench || '—', icon: Scale },
                  { label: 'Jurisdiction', value: c.jurisdiction || '—', icon: Activity },
                  { label: 'Judge', value: c.judge || '—', icon: User },
                ].map((info, i) => (
                  <div key={i}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}><info.icon size={12} />{info.label}</div>
                    <div style={{ fontSize: 14, color: 'var(--text)' }}>{info.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '24px' }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>Important Dates</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {[
                  { label: 'Filing Date', value: c.filingDate || '—', icon: Calendar },
                  { label: 'Registration Date', value: c.registrationDate || '—', icon: Calendar },
                  { label: 'Next Hearing', value: c.computedStats?.nextHearing || c.nextHearing || '—', icon: Clock },
                  { label: 'Disposal Date', value: c.disposalDate || '—', icon: Calendar },
                ].map((info, i) => (
                  <div key={i}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}><info.icon size={12} />{info.label}</div>
                    <div style={{ fontSize: 14, color: 'var(--text)' }}>{info.value}</div>
                  </div>
                ))}
              </div>
            </div>
            
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '24px' }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>Opposing Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Party</div><div style={{ fontSize: 14, color: 'var(--text)' }}>{c.opposingParty || '—'}</div></div>
                <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Lawyer</div><div style={{ fontSize: 14, color: 'var(--text)' }}>{c.opposingLawyer || '—'}</div></div>
                <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Counsel Phone</div><div style={{ fontSize: 14, color: 'var(--text)' }}>{c.opposingCounselPhone || '—'}</div></div>
                <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Counsel Email</div><div style={{ fontSize: 14, color: 'var(--text)' }}>{c.opposingCounselEmail || '—'}</div></div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '24px' }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>Case Details & Summary</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>Summary</div>
                  <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.6 }}>{c.summary || 'No summary available.'}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>Legal Issues</div>
                  <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.6 }}>{c.legalIssues || '—'}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>Relief Sought</div>
                  <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.6 }}>{c.reliefSought || '—'}</div>
                </div>
                {c.status === 'closed' || c.status === 'won' || c.status === 'lost' ? (
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>Outcome</div>
                    <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.6 }}>{c.outcome || '—'} (Date: {c.outcomeDate || '—'})</div>
                  </div>
                ) : null}
              </div>
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '24px' }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>Metadata</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Lead Advocate</div><div style={{ fontSize: 14, color: 'var(--text)' }}>{c.leadAdvocateId || c.assignedLawyer || '—'}</div></div>
                <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Responsible Staff</div><div style={{ fontSize: 14, color: 'var(--text)' }}>{c.responsibleStaffId || '—'}</div></div>
                <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Source</div><div style={{ fontSize: 14, color: 'var(--text)' }}>{c.sourceOfCase || '—'}</div></div>
                <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Tags</div><div style={{ fontSize: 14, color: 'var(--text)' }}>{c.tags || '—'}</div></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Court/Judge Tab */}
      {tab === 'court-judge' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '24px' }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>Court & Judge Selection</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Select Court</label>
                <select 
                  value={c.court || ''} 
                  onChange={e => {
                    const selectedCourt = courts.find(co => co.id === e.target.value);
                    if (selectedCourt) handleUpdate({ court: selectedCourt.name });
                  }} 
                  style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text)', fontSize: 13 }}
                >
                  <option value="">-- Select a Court --</option>
                  {courts.map(co => (
                    <option key={co.id} value={co.id}>{co.name}</option>
                  ))}
                </select>
                {c.court && !c.court && <div style={{ fontSize: 11, color: 'var(--amber)', marginTop: 4 }}>Legacy court: {c.court}</div>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Select Judge</label>
                <select 
                  value={judges.find(j => j.name === c.judge)?.id || c.judge || ''} 
                  onChange={e => {
                    const selectedJudge = judges.find(j => j.id === e.target.value);
                    if (selectedJudge) handleUpdate({ judge: selectedJudge.name });
                  }} 
                  style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text)', fontSize: 13 }}
                >
                  <option value="">-- Select a Judge --</option>
                  {judges.map(j => (
                    <option key={j.id} value={j.id}>{j.name}</option>
                  ))}
                </select>
                {c.judge && !judges.find(j => j.name === c.judge) && <div style={{ fontSize: 11, color: 'var(--amber)', marginTop: 4 }}>Legacy judge: {c.judge}</div>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Parties Tab */}
      {tab === 'parties' && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 600, fontSize: 15 }}>Parties Involved</span>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr className='table-tr' style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
              {['Role', 'Name', 'Contact', 'Organization', 'Actions'].map(h => <th key={h} style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>{h}</th>)}
            <th key="actions" style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>Actions</th></tr></thead>
            <tbody>
              {parties.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '14px 20px', fontSize: 13, fontWeight: 500 }}>{p.role}</td>
                  <td style={{ padding: '14px 20px', fontSize: 13 }}>{p.name}</td>
                  <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{p.contact || '—'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{p.organization || '—'}</td>
                  <td style={{ padding: '14px 20px' }}></td>
                </tr>
              ))}
            </tbody>
          </table>
          {parties.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No parties recorded.</div>}
        </div>
      )}

      {/* Hearings Tab */}
      {tab === 'hearings' && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 600, fontSize: 15 }}>Hearings</span>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr className='table-tr' style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
              {['Date', 'Time', 'Court', 'Type', 'Lawyer', 'Status', 'Outcome/Notes'].map(h => <th key={h} style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>{h}</th>)}
            <th key="actions" style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>Actions</th></tr></thead>
            <tbody>
              {hearings.map(h => (
                <tr key={h.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text)' }}>{h.date}</td>
                  <td style={{ padding: '14px 20px', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--blue-light)' }}>{h.time}</td>
                  <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{h.court} <br/><span style={{fontSize: 11, color: 'var(--text-faint)'}}>{h.judge}</span></td>
                  <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{h.hearingType || 'Regular'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{h.lawyer}</td>
                  <td style={{ padding: '14px 20px' }}><span style={{ fontSize: 11, padding: '4px 12px', borderRadius: '6px', background: h.status === 'completed' || h.status === 'attended' ? 'var(--green-subtle)' : h.status === 'scheduled' ? 'var(--blue-subtle)' : 'var(--amber-subtle)', color: h.status === 'completed' || h.status === 'attended' ? 'var(--green)' : h.status === 'scheduled' ? 'var(--blue-light)' : 'var(--amber)' }}>{h.status}</span></td>
                  <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{h.orderSummary || h.outcome || h.adjournmentReason || h.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {hearings.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No hearings scheduled.</div>}
        </div>
      )}

      {/* Tasks Tab */}
      {tab === 'tasks' && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 600, fontSize: 15 }}>Tasks</span>
          </div>
          {tasks.map(t => {
            const isCompleted = t.status === 'completed';
            const sColor = t.status === 'completed' ? 'var(--green)' : t.status === 'in_progress' ? 'var(--blue-light)' : t.status === 'cancelled' ? 'var(--text-faint)' : 'var(--amber)';
            const bgCol = t.status === 'completed' ? 'var(--green-subtle)' : t.status === 'in_progress' ? 'var(--blue-subtle)' : t.status === 'cancelled' ? 'var(--bg-elevated)' : 'var(--amber-subtle)';
            return (
              <div key={t.id} style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: t.priority === 'high' ? 'var(--red)' : t.priority === 'medium' ? 'var(--amber)' : 'var(--green)', marginTop: 8, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: isCompleted ? 'var(--text-muted)' : 'var(--text)', textDecoration: isCompleted ? 'line-through' : 'none' }}>{t.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Due: {t.dueDate} {t.dueTime || ''} · Assigned to: {t.assignee}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 12, padding: '4px 12px', borderRadius: '6px', background: bgCol, color: sColor, textTransform: 'capitalize', fontWeight: 500 }}>{t.status.replace('_', ' ')}</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {!isCompleted && <button onClick={() => { window.api.tasks.update(t.id, { status: 'completed' }).then(fetchData); }} style={{ padding: '4px 8px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 5, color: 'var(--text)', cursor: 'pointer', fontSize: 11 }}><CheckSquare size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />Complete</button>}
                  </div>
                </div>
              </div>
            );
          })}
          {tasks.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No tasks assigned.</div>}
        </div>
      )}

      {/* Documents Tab */}
      {tab === 'documents' && (
        <CaseDocumentsTab 
          docs={docs} 
          caseId={caseId} 
          onUploadSuccess={fetchData} 
          onDeleteSuccess={fetchData} 
          onUpdateSuccess={fetchData} 
        />
      )}

      {/* Financials Tab */}
      {tab === 'financials' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Totals */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {[
              { label: 'Total Billed', value: formatCurrency(invoices.reduce((s,i) => s + (i.status !== 'void' && i.status !== 'cancelled' ? i.total : 0), 0)), color: 'var(--text)' },
              { label: 'Total Paid', value: formatCurrency(payments.filter(p => p.status === 'paid' || p.status === 'completed').reduce((s,p) => s + p.amount, 0)), color: 'var(--green)' },
              { label: 'Outstanding Balance', value: formatCurrency(invoices.reduce((s,i) => s + (i.status !== 'void' && i.status !== 'cancelled' ? i.balanceDue : 0), 0)), color: 'var(--red)' }
            ].map((s, i) => (
              <div key={i} style={{ padding: '20px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px' }}>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>{s.label}</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: s.color, fontFamily: 'var(--font-mono)' }}>{s.value}</div>
              </div>
            ))}
          </div>

          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: 15 }}>Invoices</span>
              <button onClick={() => onNavigate('finance')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13 }}><Plus size={14} /> Create Invoice</button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr className='table-tr' style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
                {['Invoice #','Issue Date','Due Date','Total','Balance','Status'].map(h => <th key={h} style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>{h}</th>)}
              <th key="actions" style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>Actions</th></tr></thead>
              <tbody>
                {invoices.map(i => (
                  <tr key={i.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '14px 20px', fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text)' }}>{i.invoiceNumber}</td>
                    <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{i.issueDate}</td>
                    <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{i.dueDate}</td>
                    <td style={{ padding: '14px 20px', fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{formatCurrency(i.total)}</td>
                    <td style={{ padding: '14px 20px', fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 500, color: 'var(--text-muted)' }}>{formatCurrency(i.balanceDue)}</td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ fontSize: 11, padding: '4px 12px', borderRadius: '6px', background: i.status === 'paid' ? 'var(--green-subtle)' : 'var(--amber-subtle)', color: i.status === 'paid' ? 'var(--green)' : 'var(--amber)', textTransform: 'capitalize' }}>{i.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {invoices.length === 0 && <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>No invoices found for this case.</div>}
          </div>

          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: 15 }}>Payments Received</span>
              <button onClick={() => onNavigate('finance')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text)', cursor: 'pointer', fontSize: 13 }}><Plus size={14} /> Record Payment</button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr className='table-tr' style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
                {['Amount','Date','Method','Description','Status'].map(h => <th key={h} style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>{h}</th>)}
              <th key="actions" style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>Actions</th></tr></thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '14px 20px', fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{formatCurrency(p.amount)}</td>
                    <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{p.date}</td>
                    <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{p.method.replace('-',' ')}</td>
                    <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{p.description}</td>
                    <td style={{ padding: '14px 20px' }}><span style={{ fontSize: 11, padding: '4px 12px', borderRadius: '6px', background: (p.status === 'paid' || p.status === 'completed') ? 'var(--green-subtle)' : 'var(--amber-subtle)', color: (p.status === 'paid' || p.status === 'completed') ? 'var(--green)' : 'var(--amber)', textTransform: 'capitalize' }}>{p.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {payments.length === 0 && <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>No payments found for this case.</div>}
          </div>
        </div>
      )}

      {/* Notes Tab */}
      {tab === 'notes' && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>Case Notes</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {notes.map(n => (
              <div key={n.id} style={{ padding: '16px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{n.authorName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{n.createdAt}</div>
                </div>
                <div style={{ fontSize: 14, color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{n.content}</div>
                <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                </div>
              </div>
            ))}
          </div>
          {notes.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No notes yet. Add your first note.</div>}
        </div>
      )}

      {/* Timeline Tab */}
      {tab === 'timeline' && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '24px 32px' }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 24, color: 'var(--text)' }}>Chronological Events</h3>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: 20, top: 0, bottom: 0, width: 2, background: 'var(--border)' }} />
            {timeline.map((event, i) => (
              <div key={event.id} style={{ display: 'flex', gap: 24, marginBottom: 32, position: 'relative' }}>
                <div style={{ width: 42, height: 42, borderRadius: '50%', background: i === 0 ? 'var(--blue)' : 'var(--bg-elevated)', border: `2px solid ${i === 0 ? 'var(--blue)' : 'var(--border-medium)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, zIndex: 1 }}>
                  <Activity size={20} color={i === 0 ? 'white' : 'var(--text-muted)'} />
                </div>
                <div style={{ flex: 1, paddingTop: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--blue-light)' }}>{event.date}</span>
                    <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>{event.title}</span>
                  </div>
                  <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 6, lineHeight: 1.6 }}>{event.description}</p>
                  <span style={{ fontSize: 12, color: 'var(--text-faint)' }}>By {event.userName || 'System'}</span>
                </div>
              </div>
            ))}
            {timeline.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: 14 }}>No timeline events recorded.</div>}
          </div>
        </div>
      )}

      {/* Change Status Modal */}
      {statusModal && (
        <ChangeStatusModal
          currentStatus={c.status}
          onClose={() => setStatusModal(false)}
          onSave={handleStatusChange}
        />
      )}

      {/* Edit Modal */}
      {editing && (
        <EditCaseModal c={c} onClose={() => setEditing(false)} onSave={handleUpdate} />
      )}

      {whatsappModalOpen && (
        <SendWhatsAppModal 
          onClose={() => setWhatsappModalOpen(false)}
          caseId={c.id}
          clientId={c.clientId}
        />
      )}
    </div>
  );
}

function ChangeStatusModal({ currentStatus, onClose, onSave }: { currentStatus: string; onClose: () => void; onSave: (status: string, reason: string) => void }) {
  const [status, setStatus] = useState(currentStatus);
  const [reason, setReason] = useState('');

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 500, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '6px', width: '100%', maxWidth: 460, boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 600, fontSize: 15 }}>Change Status</span>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>✕</button>
        </div>
        <div style={{ padding: '20px' }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>New Status</label>
            <select value={status} onChange={e=>setStatus(e.target.value)} style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text)', fontSize: 14 }}>
              {['active', 'pending', 'closed', 'archived', 'adjourned', 'won', 'lost'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Reason / Remarks</label>
            <textarea value={reason} onChange={e=>setReason(e.target.value)} rows={3} placeholder="Provide reason for status change (required for major changes)" style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text)', fontSize: 14, resize: 'vertical' }} />
          </div>
        </div>
        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, justifyContent: 'flex-end', background: 'var(--bg-elevated)', borderRadius: '0 0 12px 12px' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text)', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={() => onSave(status, reason)} disabled={currentStatus !== status && !reason.trim() && ['closed','won','lost','archived'].includes(status)} style={{ padding: '8px 18px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>Update Status</button>
        </div>
      </div>


    </div>
  );
}

function EditCaseModal({ c, onClose, onSave }: { c: Case; onClose: () => void; onSave: (data: Partial<Case>) => void }) {
  const [formData, setFormData] = useState<Partial<Case>>({
    title: c.title || '', caseType: c.caseType || c.type || 'civil', priority: c.priority || 'medium',
    court: c.court || '', courtRoom: c.courtRoom || '', judge: c.judge || '',
    opposingParty: c.opposingParty || '', opposingLawyer: c.opposingLawyer || '',
    description: c.description || '', summary: c.summary || ''
  });

  const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text)', fontSize: 13, marginBottom: 16 };
  const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 };

  const handleChange = (field: string, value: string) => setFormData(prev => ({ ...prev, [field]: value }));

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 500, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '6px', width: '100%', maxWidth: 640, maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 600, fontSize: 15 }}>Edit Case Details</span>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>✕</button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          <label style={labelStyle}>Case Title</label>
          <input value={formData.title} onChange={e=>handleChange('title', e.target.value)} style={inputStyle} />
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={labelStyle}>Case Type</label>
              <select value={formData.caseType} onChange={e=>handleChange('caseType', e.target.value)} style={inputStyle}>
                {['criminal','civil','family','corporate','constitutional','property','tax'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Priority</label>
              <select value={formData.priority} onChange={e=>handleChange('priority', e.target.value)} style={inputStyle}>
                {['high','medium','low'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div><label style={labelStyle}>Court</label><input value={formData.court} onChange={e=>handleChange('court', e.target.value)} style={inputStyle} /></div>
            <div><label style={labelStyle}>Judge</label><input value={formData.judge} onChange={e=>handleChange('judge', e.target.value)} style={inputStyle} /></div>
            <div><label style={labelStyle}>Opposing Party</label><input value={formData.opposingParty} onChange={e=>handleChange('opposingParty', e.target.value)} style={inputStyle} /></div>
            <div><label style={labelStyle}>Opposing Lawyer</label><input value={formData.opposingLawyer} onChange={e=>handleChange('opposingLawyer', e.target.value)} style={inputStyle} /></div>
          </div>

          <label style={labelStyle}>Description</label>
          <textarea value={formData.description} onChange={e=>handleChange('description', e.target.value)} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
          
          <label style={labelStyle}>Summary (Internal)</label>
          <textarea value={formData.summary} onChange={e=>handleChange('summary', e.target.value)} rows={4} style={{ ...inputStyle, resize: 'vertical' }} />
        </div>
        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, justifyContent: 'flex-end', background: 'var(--bg-elevated)', borderRadius: '0 0 12px 12px' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text)', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={() => onSave(formData)} style={{ padding: '8px 18px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>Save Changes</button>
        </div>
      </div>


    </div>
  );
}

function CaseDocumentsTab({ docs, caseId, onUploadSuccess, onDeleteSuccess, onUpdateSuccess }: { docs: Document[], caseId: string, onUploadSuccess: () => void, onDeleteSuccess: () => void, onUpdateSuccess: () => void }) {
  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadMetadata, setUploadMetadata] = useState<Partial<Document>>({ category: 'case-document', status: 'active', versionNumber: 1, caseId });

  const filteredDocs = docs.filter(d => {
    const isTabMatch = activeTab === 'active' ? (d.status === 'active' || !d.status) : (d.status === 'archived');
    return isTabMatch;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (!uploadMetadata.name) {
        setUploadMetadata(prev => ({ ...prev, name: file.name }));
      }
    }
  };

  const [isUploading, setIsUploading] = useState(false);

  const handleUploadSubmit = async () => {
    setIsUploading(true);
    try {
      let payload: any = { ...uploadMetadata, caseId };
      if (selectedFile) {
        payload = { ...payload, filePath: (selectedFile as any).path, name: uploadMetadata.name || selectedFile.name };
      }
      const res = await window.api.documents.upload(payload);
      if (res && res.success) {
        onUploadSuccess();
        setUploadModalOpen(false);
        setSelectedFile(null);
        setUploadMetadata({ category: 'case-document', status: 'active', versionNumber: 1, caseId });
      } else if (res && res.error) {
        alert(res.error);
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleOpen = async (id: string) => {
    try {
      const res = await window.api.documents.open(id);
      if (!res.success) alert(res.error || 'Failed to open document');
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleExport = async (id: string) => {
    try {
      const res = await window.api.documents.export(id);
      if (res && res.success) {
        if (res.data) alert('Export complete!');
      } else {
        alert(res.error || 'Failed to export document');
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleArchive = async (id: string, isArchive: boolean) => {
    try {
      const res = await window.api.documents.update?.(id, { status: isArchive ? 'archived' : 'active' });
      if (res && res.success) {
        onUpdateSuccess();
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 16 }}>
          {(['active', 'archived'] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)} style={{ padding: '4px 8px', background: 'transparent', border: 'none', borderBottom: `2px solid ${activeTab === t ? 'var(--blue)' : 'transparent'}`, color: activeTab === t ? 'var(--blue-light)' : 'var(--text-muted)', fontSize: 14, fontWeight: 500, cursor: 'pointer', textTransform: 'capitalize' }}>
              {t}
            </button>
          ))}
        </div>
        <button onClick={() => setUploadModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13 }}><Plus size={14} /> Upload Document</button>
      </div>
      
      {filteredDocs.map(d => (
        <div key={d.id} style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 42, height: 42, borderRadius: '6px', background: 'var(--blue-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FileText size={20} style={{ color: 'var(--blue-light)' }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{d.name} <span style={{ fontSize: 11, color: 'var(--text-faint)', marginLeft: 8 }}>v{d.versionNumber || 1}</span></div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{d.category} - {d.size} - Uploaded {d.uploadedAt} by {d.uploadedBy}</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => handleOpen(d.id)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', cursor: 'pointer', fontSize: 12 }}>Open</button>
            <button onClick={() => handleExport(d.id)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12 }}><Download size={14} /> Export</button>
            {activeTab === 'active' ? (
              <button onClick={() => handleArchive(d.id, true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--orange)', cursor: 'pointer', fontSize: 12 }}>Archive</button>
            ) : (
              <button onClick={() => handleArchive(d.id, false)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--blue)', cursor: 'pointer', fontSize: 12 }}>Restore</button>
            )}
          </div>
        </div>
      ))}
      {filteredDocs.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No {activeTab} documents.</div>}

      {uploadModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 600, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '6px', width: '100%', maxWidth: 500, padding: 24, boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}>
            <h2 style={{ fontSize: 18, color: 'var(--text)', marginBottom: 20 }}>Upload Document</h2>
            
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Select File *</label>
              <input type="file" onChange={handleFileChange} className='form-input' style={{ display: 'block', width: '100%', fontSize: 13, color: 'var(--text)', padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6 }} />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Document Name *</label>
              <input type="text" value={uploadMetadata.name || ''} onChange={e => setUploadMetadata({...uploadMetadata, name: e.target.value})} style={{ width: '100%', padding: '9px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', fontSize: 13 }} />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Category</label>
              <select value={uploadMetadata.category || 'case-document'} onChange={e => setUploadMetadata({...uploadMetadata, category: e.target.value})} style={{ width: '100%', padding: '9px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', fontSize: 13 }}>
                <option value="case-document">Case Documents</option>
                <option value="court-order">Court Orders</option>
                <option value="legal-notice">Legal Notices</option>
                <option value="application">Applications</option>
                <option value="evidence">Evidence</option>
                <option value="contract">Contracts</option>
                <option value="client-document">Client Documents</option>
                <option value="template">Templates</option>
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
              <button onClick={() => setUploadModalOpen(false)} style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
              <button onClick={handleUploadSubmit} disabled={isUploading} style={{ padding: '8px 16px', background: 'var(--blue)', border: 'none', borderRadius: 6, color: 'white', cursor: isUploading ? 'not-allowed' : 'pointer', fontSize: 13, opacity: isUploading ? 0.7 : 1 }}>{isUploading ? 'Uploading...' : 'Upload'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
