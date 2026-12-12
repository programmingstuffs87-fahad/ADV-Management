import sys

content = """import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, AlertTriangle, Building, User } from 'lucide-react';

interface Props {
  onClose: () => void;
  onSave: () => void;
  initialCaseId?: string;
  initialDate?: string;
}

export default function CreateHearingModal({ onClose, onSave, initialCaseId, initialDate }: Props) {
  const [caseId, setCaseId] = useState(initialCaseId || '');
  const [hearingDate, setHearingDate] = useState(initialDate || '');
  const [hearingTime, setHearingTime] = useState('');
  const [hearingType, setHearingType] = useState('Initial Hearing');
  const [purpose, setPurpose] = useState('');
  const [courtId, setCourtId] = useState('');
  const [judgeId, setJudgeId] = useState('');
  const [notes, setNotes] = useState('');
  
  const [cases, setCases] = useState<any[]>([]);
  const [courts, setCourts] = useState<any[]>([]);
  const [judges, setJudges] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [conflictMsg, setConflictMsg] = useState('');

  useEffect(() => {
    (window as any).api.cases.list({ limit: 1000 }).then((res: any) => res.success && setCases(res.data || []));
    (window as any).api.courts.list().then((res: any) => res.success && setCourts(res.data || []));
    (window as any).api.judges.list().then((res: any) => res.success && setJudges(res.data || []));
  }, []);

  // Conflict Check Debounce
  useEffect(() => {
    if (!hearingDate) return;
    const check = async () => {
      const res = await (window as any).api.hearings.checkConflicts({ date: hearingDate, startTime: hearingTime, caseId });
      if (res.success && res.data && res.data.length > 0) {
        setConflictMsg('Warning: Potential scheduling conflict detected.');
      } else {
        setConflictMsg('');
      }
    };
    const t = setTimeout(check, 500);
    return () => clearTimeout(t);
  }, [hearingDate, hearingTime, caseId]);

  const save = async () => {
    if (!caseId) return setError('Case is required');
    if (!hearingDate) return setError('Date is required');

    setLoading(true);
    setError('');
    
    // Find court and judge names to satisfy legacy schema expectations if necessary,
    // although our schema supports courtId and judgeId.
    const selectedCourt = courts.find(c => c.id === courtId);
    const selectedJudge = judges.find(j => j.id === judgeId);

    const payload = {
      caseId,
      hearingDate,
      hearingTime,
      hearingType,
      purpose,
      courtId,
      judgeId,
      court: selectedCourt?.name || '',
      judge: selectedJudge?.name || '',
      notes,
      status: 'scheduled'
    };

    const res = await (window as any).api.hearings.create(payload);
    setLoading(false);
    
    if (res.success) {
      onSave();
      onClose();
    } else {
      setError(res.error || 'Failed to schedule hearing');
    }
  };

  const selectedCase = cases.find(c => c.id === caseId);

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: 12, width: '100%', maxWidth: 600, boxShadow: '0 32px 80px rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
        
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Schedule Hearing</h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>Create a new legal hearing and detect scheduling conflicts</p>
          </div>
          <button onClick={onClose} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-muted)', cursor: 'pointer', width: 32, height: 32, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={16} /></button>
        </div>

        <div style={{ padding: 24, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {error && <div style={{ background: 'var(--red-subtle)', color: 'var(--red)', padding: '12px 16px', borderRadius: 8, fontSize: 13, display: 'flex', gap: 8, alignItems: 'center' }}><AlertTriangle size={16} /> {error}</div>}
          {conflictMsg && <div style={{ background: 'var(--amber-subtle)', color: 'var(--amber)', padding: '12px 16px', borderRadius: 8, fontSize: 13, display: 'flex', gap: 8, alignItems: 'center' }}><AlertTriangle size={16} /> {conflictMsg}</div>}
          
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Select Case *</label>
            <select value={caseId} onChange={e => setCaseId(e.target.value)} style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 8, color: 'var(--text)', fontSize: 14 }}>
              <option value="">-- Select Case --</option>
              {cases.map(c => <option key={c.id} value={c.id}>{c.caseNumber} - {c.title}</option>)}
            </select>
            {selectedCase && (
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8, display: 'flex', gap: 16 }}>
                <span>Client: <strong>{selectedCase.clientName}</strong></span>
                <span>Type: <strong style={{ textTransform: 'capitalize' }}>{selectedCase.caseType}</strong></span>
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Date *</label>
              <div style={{ position: 'relative' }}>
                <Calendar size={14} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
                <input type="date" value={hearingDate} onChange={e => setHearingDate(e.target.value)} style={{ width: '100%', padding: '10px 12px 10px 36px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 8, color: 'var(--text)', fontSize: 14 }} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Time</label>
              <div style={{ position: 'relative' }}>
                <Clock size={14} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
                <input type="time" value={hearingTime} onChange={e => setHearingTime(e.target.value)} style={{ width: '100%', padding: '10px 12px 10px 36px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 8, color: 'var(--text)', fontSize: 14 }} />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Court</label>
              <div style={{ position: 'relative' }}>
                <Building size={14} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
                <select value={courtId} onChange={e => setCourtId(e.target.value)} style={{ width: '100%', padding: '10px 12px 10px 36px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 8, color: 'var(--text)', fontSize: 14 }}>
                  <option value="">-- Unassigned --</option>
                  {courts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Judge</label>
              <div style={{ position: 'relative' }}>
                <User size={14} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
                <select value={judgeId} onChange={e => setJudgeId(e.target.value)} style={{ width: '100%', padding: '10px 12px 10px 36px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 8, color: 'var(--text)', fontSize: 14 }}>
                  <option value="">-- Unassigned --</option>
                  {judges.map(j => <option key={j.id} value={j.id}>{j.name}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Hearing Type</label>
              <select value={hearingType} onChange={e => setHearingType(e.target.value)} style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 8, color: 'var(--text)', fontSize: 14 }}>
                {['Initial Hearing', 'Preliminary Hearing', 'Arguments', 'Evidence', 'Cross Examination', 'Final Arguments', 'Judgment', 'Order', 'Bail', 'Remand', 'Mentioning', 'Other'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Purpose / Subject</label>
              <input type="text" value={purpose} onChange={e => setPurpose(e.target.value)} placeholder="e.g. Present evidence" style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 8, color: 'var(--text)', fontSize: 14 }} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Additional details..." style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 8, color: 'var(--text)', fontSize: 14, resize: 'vertical' }} />
          </div>

        </div>

        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: 12, flexShrink: 0 }}>
          <button onClick={onClose} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', cursor: 'pointer', fontWeight: 500 }}>Cancel</button>
          <button onClick={save} disabled={loading} style={{ padding: '10px 20px', background: 'var(--primary)', border: 'none', borderRadius: 8, color: 'white', cursor: loading ? 'default' : 'pointer', fontWeight: 500, opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Scheduling...' : 'Schedule Hearing'}
          </button>
        </div>

      </div>
    </div>
  );
}
"""

with open('frontend/src/components/CreateHearingModal.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print("CreateHearingModal.tsx created")
