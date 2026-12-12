import React, { useState, useEffect } from 'react';
import type { Case } from '../types';

const TYPE_FILTERS = ['all', 'civil', 'criminal', 'family', 'corporate', 'tax', 'real_estate'];
const PRIORITY_FILTERS = ['all', 'low', 'medium', 'high', 'urgent'];

interface CreateCaseModalProps {
  onClose: () => void;
  onSaved: (caseId?: string) => void;
}

export function CreateCaseModal({ onClose, onSaved }: CreateCaseModalProps) {
  const [formData, setFormData] = useState<Partial<Case>>({
    title: '', caseNumber: '', caseType: 'civil', priority: 'medium', status: 'active',
    court: '', courtRoom: '', judge: '',
    filingDate: '', registrationDate: '',
    opposingParty: '', opposingLawyer: '', opposingCounselPhone: '', opposingCounselEmail: '',
    description: '', clientId: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  
  const [clients, setClients] = useState<any[]>([]);
  const [courts, setCourts] = useState<any[]>([]);
  const [judges, setJudges] = useState<any[]>([]);

  useEffect(() => {
    window.api.clients.list({ filter: 'active' }).then((res: any) => { if (res.success) setClients(res.data); });
    window.api.courts.list().then((res: any) => { if (res.success) setCourts(res.data); });
    window.api.judges.list().then((res: any) => { if (res.success) setJudges(res.data); });
  }, []);

  const inputStyle: React.CSSProperties = { width: '100%', padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text)', fontSize: 13, marginBottom: 12 };
  const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      
      if (!formData.clientId) {
        setError('Please select a client.');
        setSaving(false);
        return;
      }

      // Check dupe
      if (formData.caseNumber) {
        const dupRes = await window.api.cases.checkDuplicate?.({ caseNumber: formData.caseNumber });
        if (dupRes?.success && dupRes.data?.isDuplicate) {
          setError('A case with this number already exists.');
          setSaving(false);
          return;
        }
      }

      const selectedCourt = courts.find(c => c.id === formData.court)?.name || formData.court;
      const selectedJudge = judges.find(j => j.id === formData.judge)?.name || formData.judge;

      const res = await window.api.cases.create({ ...formData, court: selectedCourt, judge: selectedJudge });
      if (res.success) {
        onSaved(res.data?.id);
        onClose();
      } else {
        setError(res.error || 'Failed to create case');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 500, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '6px', width: '100%', maxWidth: 700, maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 600, fontSize: 15 }}>Add New Case</span>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2 }}>✕</button>
        </div>
        
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {error && <div style={{ padding: 12, background: 'var(--red-subtle)', color: 'var(--red)', borderRadius: '6px', fontSize: 13, marginBottom: 16 }}>{error}</div>}
          
          <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 12, borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>Identification</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div><label style={labelStyle}>Case Title *</label><input value={formData.title} onChange={e=>handleChange('title', e.target.value)} style={inputStyle} /></div>
            <div>
              <label style={labelStyle}>Client *</label>
              <select value={formData.clientId} onChange={e=>handleChange('clientId', e.target.value)} style={inputStyle}>
                <option value="">Select client...</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div><label style={labelStyle}>Case Number</label><input value={formData.caseNumber} onChange={e=>handleChange('caseNumber', e.target.value)} style={inputStyle} /></div>
            <div>
              <label style={labelStyle}>Type</label>
              <select value={formData.caseType} onChange={e=>handleChange('caseType', e.target.value)} style={inputStyle}>
                {TYPE_FILTERS.filter(f=>f!=='all').map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Priority</label>
              <select value={formData.priority} onChange={e=>handleChange('priority', e.target.value)} style={inputStyle}>
                {PRIORITY_FILTERS.filter(f=>f!=='all').map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginTop: 12, marginBottom: 12, borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>Court Details</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={labelStyle}>Court</label>
              <select value={formData.court} onChange={e=>handleChange('court', e.target.value)} style={inputStyle}>
                <option value="">Select court...</option>
                {courts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div><label style={labelStyle}>Court Room</label><input value={formData.courtRoom} onChange={e=>handleChange('courtRoom', e.target.value)} style={inputStyle} /></div>
            <div>
              <label style={labelStyle}>Judge</label>
              <select value={formData.judge} onChange={e=>handleChange('judge', e.target.value)} style={inputStyle}>
                <option value="">Select judge...</option>
                {judges.map(j => <option key={j.id} value={j.id}>{j.name}</option>)}
              </select>
            </div>
          </div>

          <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginTop: 12, marginBottom: 12, borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>Dates</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div><label style={labelStyle}>Filing Date</label><input type="date" value={formData.filingDate} onChange={e=>handleChange('filingDate', e.target.value)} style={inputStyle} /></div>
            <div><label style={labelStyle}>Registration Date</label><input type="date" value={formData.registrationDate} onChange={e=>handleChange('registrationDate', e.target.value)} style={inputStyle} /></div>
          </div>

          <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginTop: 12, marginBottom: 12, borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>Opposing Party</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div><label style={labelStyle}>Opposing Party Name</label><input value={formData.opposingParty} onChange={e=>handleChange('opposingParty', e.target.value)} style={inputStyle} /></div>
            <div><label style={labelStyle}>Opposing Lawyer</label><input value={formData.opposingLawyer} onChange={e=>handleChange('opposingLawyer', e.target.value)} style={inputStyle} /></div>
            <div><label style={labelStyle}>Counsel Phone</label><input value={formData.opposingCounselPhone} onChange={e=>handleChange('opposingCounselPhone', e.target.value)} style={inputStyle} /></div>
            <div><label style={labelStyle}>Counsel Email</label><input value={formData.opposingCounselEmail} onChange={e=>handleChange('opposingCounselEmail', e.target.value)} style={inputStyle} /></div>
          </div>

          <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginTop: 12, marginBottom: 12, borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>Details</h4>
          <label style={labelStyle}>Description</label>
          <textarea value={formData.description} onChange={e=>handleChange('description', e.target.value)} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
        </div>
        
        <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, justifyContent: 'flex-end', background: 'var(--bg-elevated)' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={{ padding: '8px 18px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500, opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Saving...' : 'Save Case'}
          </button>
        </div>
      </div>
    </div>
  );
}
