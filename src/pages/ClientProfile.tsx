import React, { useState, useEffect, useRef } from 'react';
import { Briefcase, Calendar, CheckSquare, FileText, CreditCard, Clock, MessageSquare, Plus, Edit2, Archive, RotateCcw, Building2, Users } from 'lucide-react';
import type { AppState, Page, Client, ClientNote, ClientTimelineEntry } from '../types';
import SendWhatsAppModal from '../components/SendWhatsAppModal';
import { formatCurrency } from '../utils/currency';

interface ClientProfileProps {
  clientId: string;
  onNavigate: (page: Page, id?: string) => void;
}

export default function ClientProfile({ clientId, onNavigate }: ClientProfileProps) {
  const [tab, setTab] = useState<'overview' | 'cases' | 'hearings' | 'tasks' | 'documents' | 'billing' | 'notes' | 'timeline' | 'communications'>('overview');
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await (window as any).api.clients.uploadPhoto(clientId, e.target.files[0]);
      loadData();
    }
  };
  const [editMode, setEditMode] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  
  const [cases, setCases] = useState<any[]>([]);
  const [hearings, setHearings] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [notes, setNotes] = useState<ClientNote[]>([]);
  const [timeline, setTimeline] = useState<ClientTimelineEntry[]>([]);
  
  const [noteForm, setNoteForm] = useState({ content: '', editingId: null as string | null });
  const [editForm, setEditForm] = useState<Partial<Client>>({});
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [communicationsHistory, setCommunicationsHistory] = useState<any[]>([]);

  const loadData = async () => {
    setLoading(true);
    const api = (window as any).api;
    try {
      if (api.clients?.get) setClient(await api.clients.get(clientId));
      if (api.cases?.list) {
        const cRes = await api.cases.list({ clientId });
        setCases(cRes.data || cRes || []);
      }
      if (api.hearings?.list) {
        const hRes = await api.hearings.list({ clientId });
        setHearings(hRes.data || hRes || []);
      }
      if (api.tasks?.list) {
        const tRes = await api.tasks.list({ clientId });
        setTasks(tRes.data || tRes || []);
      }
      if (api.documents?.list) {
        const dRes = await api.documents.list({ clientId });
        setDocuments(dRes.data || dRes || []);
      }
      if (api.finance?.listPayments) {
        const pRes = await api.finance.listPayments({ clientId });
        setPayments(pRes.data || pRes || []);
      }
      if (api.finance?.listInvoices) {
        const iRes = await api.finance.listInvoices({ clientId });
        setInvoices(iRes.data || iRes || []);
      }
      if (api.clients?.listNotes) setNotes(await api.clients.listNotes(clientId));
      if (api.timeline && api.timeline.getClientTimeline) {
        const tlRes = await api.timeline.getClientTimeline(clientId);
        if (tlRes.success) setTimeline(tlRes.data || []);
        else setTimeline(tlRes || []);
      }
      if (api.communications?.list) {
        const commRes = await api.communications.list({ clientId });
        if (commRes.success) setCommunicationsHistory(commRes.data || []);
      }
      try {
        if (api.clients?.getPhoto) {
          const photo = await api.clients.getPhoto(clientId);
          if (photo && photo.success) setPhotoUrl(photo.data);
        }
      } catch (e) {
        setPhotoUrl(null);
      }
    } catch (e) {
      console.error("Error loading client data", e);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (clientId) loadData();
  }, [clientId]);

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await (window as any).api.clients.update(clientId, editForm);
      setEditMode(false);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteForm.content.trim()) return;
    try {
      if (noteForm.editingId) {
        await (window as any).api.clients.updateNote(noteForm.editingId, noteForm.content);
      } else {
        await (window as any).api.clients.addNote(clientId, noteForm.content);
      }
      setNoteForm({ content: '', editingId: null });
      if ((window as any).api.clients?.listNotes) {
        setNotes(await (window as any).api.clients.listNotes(clientId));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const deleteNote = async (id: string) => {
    if (window.confirm('Delete note?')) {
      try {
        await (window as any).api.clients.deleteNote(id);
        setNotes(notes.filter(n => n.id !== id));
      } catch (e) {
        console.error(e);
      }
    }
  };

  const toggleArchive = async () => {
    const isArchived = client?.status === 'archived';
    if (!isArchived && !window.confirm('Archive this client?')) return;
    
    try {
      if (isArchived) {
        if ((window as any).api.clients?.restore) {
          await (window as any).api.clients.restore(clientId);
        } else {
          await (window as any).api.clients.update(clientId, { status: 'active' });
        }
      } else {
        await (window as any).api.clients.archive(clientId);
      }
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading || !client) {
    return <div style={{ padding: '40px', color: 'var(--text-muted)', textAlign: 'center' }}>Loading profile...</div>;
  }

  const initials = client?.name ? client.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() : 'C';
  const isArchived = client?.status === 'archived';

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ padding: '24px', borderBottom: '1px solid var(--border)', backgroundColor: 'var(--bg-card)' }}>
        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
          <div style={{ position: 'relative' }}>
            <div 
              style={{ 
                width: '64px', height: '64px', borderRadius: '50%', overflow: 'hidden', cursor: 'pointer',
                backgroundColor: client.type === 'corporate' ? 'var(--amber-subtle)' : 'var(--blue-subtle)',
                color: client.type === 'corporate' ? 'var(--amber)' : 'var(--blue)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 600
              }}
              onClick={() => photoInputRef.current?.click()}
            >
              {photoUrl ? <img src={photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
            </div>
            {photoUrl && (
              <button onClick={() => (window as any).api.clients?.removePhoto?.(clientId).then(loadData)}
                style={{ position: 'absolute', top: '-4px', right: '-4px', width: '20px', height: '20px', borderRadius: '50%', background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>
                &times;
              </button>
            )}
          </div>
          
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 'bold', color: 'var(--text)' }}>
                {client.name}
              </h1>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-muted)', backgroundColor: 'var(--bg-elevated)', padding: '2px 8px', borderRadius: '6px' }}>
                {client.clientNumber || '—'}
              </span>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 600, padding: '2px 8px', borderRadius: '6px', 
                backgroundColor: client.type === 'corporate' ? 'var(--amber-subtle)' : 'var(--blue-subtle)',
                color: client.type === 'corporate' ? 'var(--amber)' : 'var(--blue)' }}>
                {client.type}
              </span>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 600, padding: '2px 8px', borderRadius: '6px',
                backgroundColor: client.status === 'active' ? 'var(--green-subtle)' : isArchived ? 'var(--amber-subtle)' : 'var(--bg-elevated)',
                color: client.status === 'active' ? 'var(--green)' : isArchived ? 'var(--amber)' : 'var(--text-muted)' }}>
                {client.status}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '16px', color: 'var(--text-muted)', fontSize: '13px' }}>
              {client.phone && <span>Phone: {client.phone}</span>}
              {client.whatsapp && <span>WA: {client.whatsapp}</span>}
              {client.email && <span>Email: {client.email}</span>}
              {client.cnic && <span>CNIC: <span style={{ fontFamily: 'var(--font-mono)' }}>{client.cnic}</span></span>}
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button onClick={() => onNavigate('ai-assistant', `client:${clientId}`)} style={{ padding: '8px 12px', borderRadius: '7px', border: '1px solid rgba(124,58,237,0.25)', backgroundColor: 'var(--violet-subtle)', color: 'var(--violet)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
              <Briefcase size={14} /> Ask AI
            </button>
            <button onClick={() => setTab('notes')} style={{ padding: '8px 12px', borderRadius: '7px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
              <MessageSquare size={14} /> Add Note
            </button>

            <button 
              onClick={() => { setEditForm(client); setEditMode(true); }}
              style={{ padding: '8px 12px', borderRadius: '7px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
              <Edit2 size={14} /> Edit
            </button>
            <button 
              onClick={toggleArchive}
              style={{ padding: '8px 12px', borderRadius: '7px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: isArchived ? 'var(--blue)' : 'var(--amber)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
              {isArchived ? <RotateCcw size={14} /> : <Archive size={14} />} {isArchived ? 'Restore' : 'Archive'}
            </button>
          </div>

        </div>
      </div>

      {/* Stats Bar */}
      <div style={{ padding: '16px 24px', display: 'flex', gap: '24px', backgroundColor: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
        <div><div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Total Cases</div><div style={{ fontSize: '16px', fontWeight: 600 }}>{client.totalCases || 0}</div></div>
        <div><div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Active Cases</div><div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--blue)' }}>{client.activeCases || 0}</div></div>
        <div><div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Closed Cases</div><div style={{ fontSize: '16px', fontWeight: 600 }}>{client.closedCases || 0}</div></div>
        <div><div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Hearings</div><div style={{ fontSize: '16px', fontWeight: 600 }}>{client.upcomingHearings || 0}</div></div>
        <div><div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Tasks</div><div style={{ fontSize: '16px', fontWeight: 600 }}>{client.pendingTasks || 0}</div></div>
        <div style={{ marginLeft: 'auto', textAlign: 'right' }}><div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Outstanding</div><div style={{ fontSize: '16px', fontWeight: 600, fontFamily: 'var(--font-mono)', color: (client.outstandingBalance || 0) > 0 ? 'var(--amber)' : 'var(--text)' }}>{formatCurrency(client.outstandingBalance || 0)}</div></div>
      </div>

      {/* Tabs Nav */}
      <div style={{ display: 'flex', padding: '0 24px', borderBottom: '1px solid var(--border)', backgroundColor: 'var(--bg-card)' }}>
        {[
          { id: 'overview', icon: <Users size={16} />, label: 'Overview' },
          { id: 'cases', icon: <Briefcase size={16} />, label: 'Cases' },
          { id: 'hearings', icon: <Calendar size={16} />, label: 'Hearings' },
          { id: 'tasks', icon: <CheckSquare size={16} />, label: 'Tasks' },
          { id: 'documents', icon: <FileText size={16} />, label: 'Documents' },
          { id: 'billing', icon: <CreditCard size={16} />, label: 'Billing' },
          { id: 'notes', icon: <MessageSquare size={16} />, label: 'Notes' },
          { id: 'timeline', icon: <Clock size={16} />, label: 'Timeline' },
          { id: 'communications', icon: <MessageSquare size={16} />, label: 'Communications' },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            style={{
              padding: '16px 20px', border: 'none', background: 'transparent', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 500,
              color: tab === t.id ? 'var(--blue)' : 'var(--text-muted)',
              borderBottom: tab === t.id ? '2px solid var(--blue)' : '2px solid transparent',
              marginBottom: '-1px'
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
        
        {tab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <section style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', color: 'var(--text)' }}>Personal Information</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Father/Husband Name</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{client.fatherOrHusbandName || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Gender</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{client.gender || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Date of Birth</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{client.dateOfBirth || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>CNIC</div><div style={{ fontSize: '14px', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{client.cnic || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Passport</div><div style={{ fontSize: '14px', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{client.passportNumber || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Occupation</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{client.occupation || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Nationality</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{client.nationality || '—'}</div></div>
                </div>
              </section>

              <section style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', color: 'var(--text)' }}>Contact & Address</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Phone (Primary)</div><div style={{ fontSize: '14px', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{client.phone || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Secondary Phone</div><div style={{ fontSize: '14px', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{client.secondaryPhone || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>WhatsApp</div><div style={{ fontSize: '14px', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{client.whatsapp || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Email</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{client.email || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Pref. Comm.</div><div style={{ fontSize: '14px', color: 'var(--text)', textTransform: 'capitalize' }}>{client.preferredCommunication || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Alternate Contact</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{client.alternateContact || '—'}</div></div>
                  <div style={{ gridColumn: 'span 2', marginTop: '8px' }}><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Current Address</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{client.address || '—'}</div></div>
                  <div style={{ gridColumn: 'span 2' }}><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Permanent Address</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{client.permanentAddress || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>City / District</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{[client.city, client.district].filter(Boolean).join(' / ') || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Province / Country</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{[client.province, client.country].filter(Boolean).join(' / ') || '—'}</div></div>
                </div>
              </section>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <section style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', color: 'var(--text)' }}>Practice Info</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Source / Referral</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{client.source || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Assigned Lawyer</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{client.assignedLawyer || '—'}</div></div>
                  <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Internal Remarks</div><div style={{ fontSize: '14px', color: 'var(--text)' }}>{client.internalRemarks || '—'}</div></div>
                </div>
              </section>

              <section style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ margin: 0, fontSize: '15px', color: 'var(--text)' }}>Recent Notes</h3>
                  <button onClick={() => setTab('notes')} style={{ background: 'none', border: 'none', color: 'var(--blue)', fontSize: '12px', cursor: 'pointer', padding: 0 }}>View All</button>
                </div>
                {notes.length === 0 ? (
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>No notes yet.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {notes.slice(0, 3).map(n => (
                      <div key={n.id} style={{ padding: '12px', backgroundColor: 'var(--bg-elevated)', borderRadius: '7px', fontSize: '13px' }}>
                        <div style={{ color: 'var(--text)' }}>{n.content}</div>
                        <div style={{ marginTop: '8px', fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(n.createdAt).toLocaleDateString()}</div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {tab === 'cases' && (
          <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '6px', border: '1px solid var(--border)', overflow: 'hidden' }}>
            {cases.length === 0 ? <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No cases found.</div> : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr className='table-tr' style={{ backgroundColor: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Case Number</th>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Title</th>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Court</th>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Type</th>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {cases.map(c => (
                    <tr key={c.id} onClick={() => onNavigate('case-detail', c.id)} style={{ borderBottom: '1px solid var(--border-medium)', cursor: 'pointer' }}>
                      <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)', color: 'var(--blue)' }}>{c.caseNumber}</td>
                      <td style={{ padding: '12px 16px', fontWeight: 500 }}>{c.title}</td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{c.court}</td>
                      <td style={{ padding: '12px 16px', textTransform: 'capitalize' }}>{c.type}</td>
                      <td style={{ padding: '12px 16px' }}>{c.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'hearings' && (
          <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '6px', border: '1px solid var(--border)', overflow: 'hidden' }}>
            {hearings.length === 0 ? <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No hearings scheduled.</div> : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr className='table-tr' style={{ backgroundColor: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Date & Time</th>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Case</th>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Court</th>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Purpose</th>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {hearings.map(h => (
                    <tr key={h.id} style={{ borderBottom: '1px solid var(--border-medium)' }}>
                      <td style={{ padding: '12px 16px' }}>
                        <div>{new Date(h.date).toLocaleDateString()}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{h.time}</div>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ color: 'var(--blue)', fontFamily: 'var(--font-mono)' }}>{h.caseNumber}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{h.caseTitle}</div>
                      </td>
                      <td style={{ padding: '12px 16px' }}>{h.court}</td>
                      <td style={{ padding: '12px 16px' }}>{h.notes}</td>
                      <td style={{ padding: '12px 16px', textTransform: 'capitalize' }}>{h.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'tasks' && (
          <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '6px', border: '1px solid var(--border)', overflow: 'hidden' }}>
            {tasks.length === 0 ? <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No tasks found.</div> : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr className='table-tr' style={{ backgroundColor: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Task</th>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Due Date</th>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Priority</th>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Case</th>
                    <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map(t => {
                    const isCompleted = t.status === 'completed';
                    const sColor = t.status === 'completed' ? 'var(--green)' : t.status === 'in_progress' ? 'var(--blue-light)' : t.status === 'cancelled' ? 'var(--text-faint)' : 'var(--amber)';
                    const bgCol = t.status === 'completed' ? 'var(--green-subtle)' : t.status === 'in_progress' ? 'var(--blue-subtle)' : t.status === 'cancelled' ? 'var(--bg-elevated)' : 'var(--amber-subtle)';
                    return (
                      <tr key={t.id} style={{ borderBottom: '1px solid var(--border-medium)' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 500, textDecoration: isCompleted ? 'line-through' : 'none', color: isCompleted ? 'var(--text-muted)' : 'var(--text)' }}>{t.title}</td>
                        <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{t.dueDate} {t.dueTime || ''}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '11px', textTransform: 'uppercase', backgroundColor: t.priority === 'high' ? 'rgba(239, 68, 68, 0.1)' : t.priority === 'medium' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: t.priority === 'high' ? 'var(--red)' : t.priority === 'medium' ? 'var(--amber)' : 'var(--green)' }}>{t.priority}</span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '11px', textTransform: 'uppercase', backgroundColor: bgCol, color: sColor, fontWeight: 500 }}>{t.status.replace('_', ' ')}</span>
                        </td>
                        <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)' }}>{t.caseNumber || '—'}</td>
                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                            {!isCompleted && <button onClick={() => { (window as any).api.tasks.update(t.id, { status: 'completed' }).then(loadData); }} style={{ padding: '4px 8px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 4, color: 'var(--text)', cursor: 'pointer', fontSize: 11 }}><CheckSquare size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />Complete</button>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'documents' && (
          <ClientDocumentsTab 
            clientId={clientId}
            docs={documents} 
            onUploadSuccess={loadData} 
            onUpdateSuccess={loadData} 
          />
        )}

        {tab === 'billing' && (() => {
          const totalInvoiced = invoices.reduce((sum, inv) => sum + (inv.status !== 'void' && inv.status !== 'cancelled' ? inv.total : 0), 0);
          const totalPaid = payments.filter(p => p.status === 'paid' || p.status === 'completed').reduce((sum, p) => sum + p.amount, 0);
          const outstanding = invoices.reduce((sum, inv) => sum + (inv.status !== 'void' && inv.status !== 'cancelled' ? inv.balanceDue : 0), 0);
          return (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
              <div style={{ backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '8px' }}>Total Invoiced</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>{formatCurrency(totalInvoiced)}</div>
              </div>
              <div style={{ backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '8px' }}>Total Paid</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>{formatCurrency(totalPaid)}</div>
              </div>
              <div style={{ backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '8px' }}>Outstanding Balance</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: outstanding > 0 ? 'var(--amber)' : 'var(--text)', fontFamily: 'var(--font-mono)' }}>{formatCurrency(outstanding)}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
              <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '6px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                  <h3 style={{ margin: 0, fontSize: '15px' }}>Invoices</h3>
                </div>
                {invoices.length === 0 ? <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No invoices found.</div> : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                    <thead>
                      <tr className='table-tr' style={{ backgroundColor: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
                        <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Invoice #</th>
                        <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Issue Date</th>
                        <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Due Date</th>
                        <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Total</th>
                        <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Balance</th>
                        <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.map(i => (
                        <tr key={i.id} style={{ borderBottom: '1px solid var(--border-medium)' }}>
                          <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)' }}>{i.invoiceNumber}</td>
                          <td style={{ padding: '12px 16px' }}>{i.issueDate}</td>
                          <td style={{ padding: '12px 16px' }}>{i.dueDate}</td>
                          <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{formatCurrency(i.total)}</td>
                          <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{formatCurrency(i.balanceDue)}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ padding: '2px 8px', borderRadius: '6px', fontSize: '11px', textTransform: 'uppercase', backgroundColor: i.status === 'paid' ? 'var(--green-subtle)' : 'var(--amber-subtle)', color: i.status === 'paid' ? 'var(--green)' : 'var(--amber)' }}>{i.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '6px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                  <h3 style={{ margin: 0, fontSize: '15px' }}>Payments</h3>
                </div>
                {payments.length === 0 ? <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No payments found.</div> : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                    <thead>
                      <tr className='table-tr' style={{ backgroundColor: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
                        <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Date</th>
                        <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Case</th>
                        <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Description</th>
                        <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Method</th>
                        <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
                        <th className='table-th' style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map(p => (
                        <tr key={p.id} style={{ borderBottom: '1px solid var(--border-medium)' }}>
                          <td style={{ padding: '12px 16px' }}>{new Date(p.date).toLocaleDateString()}</td>
                          <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)' }}>{p.caseNumber || '—'}</td>
                          <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{p.description}</td>
                          <td style={{ padding: '12px 16px', textTransform: 'capitalize' }}>{p.method}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ padding: '2px 8px', borderRadius: '6px', fontSize: '11px', textTransform: 'uppercase', backgroundColor: (p.status === 'paid' || p.status === 'completed') ? 'var(--green-subtle)' : 'var(--amber-subtle)', color: (p.status === 'paid' || p.status === 'completed') ? 'var(--green)' : 'var(--amber)' }}>{p.status}</span>
                          </td>
                          <td style={{ padding: '12px 16px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{formatCurrency(p.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
          );
        })()}

        {tab === 'notes' && (
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '6px', border: '1px solid var(--border)', marginBottom: '24px' }}>
              <form onSubmit={handleNoteSubmit}>
                <textarea
                  value={noteForm.content}
                  onChange={e => setNoteForm({ ...noteForm, content: e.target.value })}
                  placeholder="Add a note about this client..."
                  style={{ width: '100%', height: '100px', padding: '12px', borderRadius: '7px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)', marginBottom: '12px', resize: 'vertical' }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  {noteForm.editingId && <button type="button" onClick={() => setNoteForm({ content: '', editingId: null })} style={{ padding: '8px 16px', borderRadius: '7px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text)', cursor: 'pointer' }}>Cancel</button>}
                  <button type="submit" disabled={!noteForm.content.trim()} style={{ padding: '8px 16px', borderRadius: '7px', border: 'none', backgroundColor: 'var(--blue)', color: 'white', cursor: 'pointer', fontWeight: 500, opacity: noteForm.content.trim() ? 1 : 0.5 }}>
                    {noteForm.editingId ? 'Update Note' : 'Add Note'}
                  </button>
                </div>
              </form>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {notes.length === 0 ? <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>No notes yet.</div> : notes.map(n => (
                <div key={n.id} style={{ backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text)' }}>{n.authorName}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(n.createdAt).toLocaleString()}</div>
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: 1.5, marginBottom: '12px' }}>{n.content}</div>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => setNoteForm({ content: n.content, editingId: n.id })} style={{ background: 'none', border: 'none', color: 'var(--blue)', fontSize: '12px', cursor: 'pointer', padding: 0 }}>Edit</button>
                    <button onClick={() => deleteNote(n.id)} style={{ background: 'none', border: 'none', color: 'red', fontSize: '12px', cursor: 'pointer', padding: 0 }}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'timeline' && (
          <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
            {timeline.length === 0 ? <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No timeline events found.</div> : (
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '11px', top: '10px', bottom: '10px', width: '2px', backgroundColor: 'var(--border)' }}></div>
                {timeline.map((item, i) => {
                  const typeColors: Record<string, string> = { client: 'var(--blue)', case: 'var(--violet)', hearing: 'var(--amber)', task: 'var(--green)', document: 'var(--blue)', payment: 'var(--green)', audit: 'gray' };
                  const color = typeColors[item.type] || 'gray';
                  return (
                    <div key={item.id || i} style={{ display: 'flex', gap: '20px', marginBottom: '24px', position: 'relative' }}>
                      <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: color, border: '4px solid var(--bg-card)', zIndex: 1, marginTop: '2px' }}></div>
                      <div style={{ flex: 1, backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <div style={{ fontWeight: 600, color: 'var(--text)' }}>{item.title}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(item.date).toLocaleString()}</div>
                        </div>
                        {item.description && <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>{item.description}</div>}
                        {(item.caseNumber || item.userName) && (
                          <div style={{ display: 'flex', gap: '12px', marginTop: '12px', fontSize: '12px' }}>
                            {item.caseNumber && <span style={{ color: 'var(--blue)', fontFamily: 'var(--font-mono)' }}>{item.caseNumber}</span>}
                            {item.userName && <span style={{ color: 'var(--text-muted)' }}>by {item.userName}</span>}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'communications' && (
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>Communication History</h3>
              <button onClick={() => setWhatsappModalOpen(true)} style={{ padding: '8px 16px', background: '#25D366', color: 'white', border: 'none', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
                <MessageSquare size={16} /> Send WhatsApp
              </button>
            </div>
            
            {communicationsHistory.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px', backgroundColor: 'var(--bg-card)', borderRadius: '6px', border: '1px solid var(--border)' }}>No communications found.</div>
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                {communicationsHistory.map(c => (
                  <div key={c.id} style={{ backgroundColor: 'var(--bg-card)', padding: '16px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 11, textTransform: 'uppercase', padding: '2px 8px', borderRadius: '6px', backgroundColor: c.direction === 'outbound' ? 'var(--blue-subtle)' : 'var(--green-subtle)', color: c.direction === 'outbound' ? 'var(--blue)' : 'var(--green)' }}>{c.direction}</span>
                        <span style={{ fontSize: 11, textTransform: 'uppercase', padding: '2px 8px', borderRadius: '6px', backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>{c.channel}</span>
                        <span style={{ fontSize: 13, fontWeight: 500 }}>Status: {c.status}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(c.createdAt || c.sentAt || '').toLocaleString()}</div>
                    </div>
                    <div style={{ fontSize: 14, fontFamily: 'monospace', whiteSpace: 'pre-wrap', color: 'var(--text)' }}>
                      {c.content}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Edit Modal */}
      {editMode && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '6px', width: '100%', maxWidth: '800px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', border: '1px solid var(--border)' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '18px' }}>Edit Client Profile</h2>
              <button onClick={() => setEditMode(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '20px' }}>&times;</button>
            </div>
            
            <div style={{ padding: '20px', overflowY: 'auto', flex: 1 }}>
              <form id="edit-client-form" onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <fieldset style={{ border: '1px solid var(--border)', borderRadius: '7px', padding: '16px', margin: 0 }}>
                  <legend style={{ padding: '0 8px', fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Basic Information</legend>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Name *</label>
                      <input type="text" value={editForm.name || ''} onChange={e => setEditForm({...editForm, name: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} required />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Type</label>
                      <select value={editForm.type || 'individual'} onChange={e => setEditForm({...editForm, type: e.target.value as any})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }}>
                        <option value="individual">Individual</option>
                        <option value="corporate">Corporate</option>
                      </select>
                    </div>
                  </div>
                </fieldset>

                <fieldset style={{ border: '1px solid var(--border)', borderRadius: '7px', padding: '16px', margin: 0 }}>
                  <legend style={{ padding: '0 8px', fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Identity</legend>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                    <div><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Father/Husband Name</label>
                      <input type="text" value={editForm.fatherOrHusbandName || ''} onChange={e => setEditForm({...editForm, fatherOrHusbandName: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} /></div>
                    <div><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Gender</label>
                      <select value={editForm.gender || ''} onChange={e => setEditForm({...editForm, gender: e.target.value as any})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }}>
                        <option value="">Select...</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                      </select></div>
                    <div><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Date of Birth</label>
                      <input type="date" value={editForm.dateOfBirth || ''} onChange={e => setEditForm({...editForm, dateOfBirth: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} /></div>
                    <div><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>CNIC</label>
                      <input type="text" value={editForm.cnic || ''} onChange={e => setEditForm({...editForm, cnic: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)', fontFamily: 'var(--font-mono)' }} /></div>
                    <div><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Passport Number</label>
                      <input type="text" value={editForm.passportNumber || ''} onChange={e => setEditForm({...editForm, passportNumber: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)', fontFamily: 'var(--font-mono)' }} /></div>
                    <div><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Nationality</label>
                      <input type="text" value={editForm.nationality || ''} onChange={e => setEditForm({...editForm, nationality: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} /></div>
                  </div>
                </fieldset>

                <fieldset style={{ border: '1px solid var(--border)', borderRadius: '7px', padding: '16px', margin: 0 }}>
                  <legend style={{ padding: '0 8px', fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Contact</legend>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Phone</label>
                      <input type="text" value={editForm.phone || ''} onChange={e => setEditForm({...editForm, phone: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} /></div>
                    <div><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>WhatsApp</label>
                      <input type="text" value={editForm.whatsapp || ''} onChange={e => setEditForm({...editForm, whatsapp: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} /></div>
                    <div><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Email</label>
                      <input type="email" value={editForm.email || ''} onChange={e => setEditForm({...editForm, email: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} /></div>
                    <div><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Preferred Comm.</label>
                      <select value={editForm.preferredCommunication || ''} onChange={e => setEditForm({...editForm, preferredCommunication: e.target.value as any})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }}>
                        <option value="">Select...</option><option value="phone">Phone</option><option value="whatsapp">WhatsApp</option><option value="email">Email</option><option value="sms">SMS</option>
                      </select></div>
                  </div>
                </fieldset>

                <fieldset style={{ border: '1px solid var(--border)', borderRadius: '7px', padding: '16px', margin: 0 }}>
                  <legend style={{ padding: '0 8px', fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Address</legend>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div style={{ gridColumn: 'span 2' }}><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Current Address</label>
                      <input type="text" value={editForm.address || ''} onChange={e => setEditForm({...editForm, address: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} /></div>
                    <div style={{ gridColumn: 'span 2' }}><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Permanent Address</label>
                      <input type="text" value={editForm.permanentAddress || ''} onChange={e => setEditForm({...editForm, permanentAddress: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} /></div>
                    <div><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>City</label>
                      <input type="text" value={editForm.city || ''} onChange={e => setEditForm({...editForm, city: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} /></div>
                    <div><label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Province</label>
                      <input type="text" value={editForm.province || ''} onChange={e => setEditForm({...editForm, province: e.target.value})}
                        style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} /></div>
                  </div>
                </fieldset>
              </form>
            </div>
            
            <div style={{ padding: '20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: 'var(--bg-elevated)', borderRadius: '0 0 10px 10px' }}>
              <button onClick={() => setEditMode(false)} style={{ padding: '8px 16px', borderRadius: '7px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text)', cursor: 'pointer', fontWeight: 500 }}>Cancel</button>
              <button type="submit" form="edit-client-form" style={{ padding: '8px 16px', borderRadius: '7px', border: 'none', backgroundColor: 'var(--blue)', color: 'white', cursor: 'pointer', fontWeight: 500 }}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
      {whatsappModalOpen && (
        <SendWhatsAppModal 
          onClose={() => setWhatsappModalOpen(false)}
          clientId={clientId}
        />
      )}
    </div>
  );
}

function ClientDocumentsTab({ docs, clientId, onUploadSuccess, onUpdateSuccess }: { docs: any[], clientId: string, onUploadSuccess: () => void, onUpdateSuccess: () => void }) {
  const [activeTab, setActiveTab] = React.useState<'active' | 'archived'>('active');
  const [uploadModalOpen, setUploadModalOpen] = React.useState(false);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [uploadMetadata, setUploadMetadata] = React.useState<any>({ category: 'client-document', status: 'active', versionNumber: 1, clientId });
  const [isUploading, setIsUploading] = React.useState(false);

  const filteredDocs = docs.filter(d => {
    const isTabMatch = activeTab === 'active' ? (d.status === 'active' || !d.status) : (d.status === 'archived');
    return isTabMatch;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (!uploadMetadata.name) {
        setUploadMetadata((prev: any) => ({ ...prev, name: file.name }));
      }
    }
  };

  const handleUploadSubmit = async () => {
    try {
      let payload = { ...uploadMetadata, clientId };
      if (selectedFile) {
        payload = { ...payload, filePath: (selectedFile as any).path, name: uploadMetadata.name || selectedFile.name };
      }
      const res = await (window as any).api.documents.upload(payload);
      if (res && res.success) {
        onUploadSuccess();
        setUploadModalOpen(false);
        setSelectedFile(null);
        setUploadMetadata({ category: 'client-document', status: 'active', versionNumber: 1, clientId });
      } else if (res && res.error) {
        alert(res.error);
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleAction = async (action: string, id: string) => {
    try {
      if (action === 'open') {
        const res = await (window as any).api.documents.open(id);
        if (!res.success) alert(res.error);
      } else if (action === 'export') {
        const res = await (window as any).api.documents.export(id);
        if (res && !res.success) alert(res.error);
        else if (res && res.success && res.data) alert('Export complete!');
      } else if (action === 'archive' || action === 'restore') {
        const res = await (window as any).api.documents.update?.(id, { status: action === 'archive' ? 'archived' : 'active' });
        if (res && res.success) onUpdateSuccess();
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
        <button onClick={() => setUploadModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13 }}><Plus size={14} /> Upload</button>
      </div>
      
      {filteredDocs.map(d => (
        <div key={d.id} style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{d.name} <span style={{ fontSize: 11, color: 'var(--text-faint)', marginLeft: 8 }}>v{d.versionNumber || 1}</span></div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{d.category} - {d.size} - Uploaded by {d.uploadedBy}</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => handleAction('open', d.id)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', cursor: 'pointer', fontSize: 12 }}>Open</button>
            <button onClick={() => handleAction('export', d.id)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12 }}>Export</button>
            <button onClick={() => handleAction(activeTab === 'active' ? 'archive' : 'restore', d.id)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, color: activeTab === 'active' ? 'var(--orange)' : 'var(--blue)', cursor: 'pointer', fontSize: 12 }}>{activeTab === 'active' ? 'Archive' : 'Restore'}</button>
          </div>
        </div>
      ))}
      {filteredDocs.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No {activeTab} documents.</div>}

      {uploadModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 600, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '6px', width: '100%', maxWidth: 500, padding: 24 }}>
            <h2 style={{ fontSize: 18, color: 'var(--text)', marginBottom: 20 }}>Upload Document</h2>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Select File *</label>
              <input type="file" onChange={handleFileChange} className='form-input' style={{ display: 'block', width: '100%', fontSize: 13, color: 'var(--text)', padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6 }} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Document Name *</label>
              <input type="text" value={uploadMetadata.name || ''} onChange={e => setUploadMetadata({...uploadMetadata, name: e.target.value})} style={{ width: '100%', padding: '9px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', fontSize: 13 }} />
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
