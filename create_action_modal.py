import sys

content = """import React, { useState } from 'react';
import { X, Calendar, AlertTriangle } from 'lucide-react';

export default function HearingActionModal({ action, hearing, onClose, onSave }: any) {
  const [date, setDate] = useState(hearing.hearingDate || '');
  const [time, setTime] = useState(hearing.hearingTime || '');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    let endpoint = (window as any).api.hearings;
    
    if (action === 'reschedule') {
      await endpoint.reschedule(hearing.id, { date, time, reason });
    } else if (action === 'adjourn') {
      await endpoint.adjourn(hearing.id, { reason, nextDate: date, nextTime: time });
    } else if (action === 'complete') {
      await endpoint.complete(hearing.id, { outcome: reason, nextDate: date, nextTime: time });
    } else if (action === 'cancel') {
      await endpoint.update(hearing.id, { status: 'cancelled', notes: reason });
    }
    
    setLoading(false);
    onSave();
    onClose();
  };

  const getTitle = () => {
    if (action === 'reschedule') return 'Reschedule Hearing';
    if (action === 'adjourn') return 'Adjourn Hearing';
    if (action === 'complete') return 'Complete Hearing';
    if (action === 'cancel') return 'Cancel Hearing';
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: 12, width: '100%', maxWidth: 500, boxShadow: '0 32px 80px rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column' }}>
        
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)' }}>{getTitle()}</h2>
          <button onClick={onClose} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-muted)', cursor: 'pointer', width: 32, height: 32, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={16} /></button>
        </div>

        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {action !== 'cancel' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>{action === 'reschedule' ? 'New Date' : 'Next Date (Optional)'}</label>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 8, color: 'var(--text)', fontSize: 14 }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>{action === 'reschedule' ? 'New Time' : 'Next Time (Optional)'}</label>
                <input type="time" value={time} onChange={e => setTime(e.target.value)} style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 8, color: 'var(--text)', fontSize: 14 }} />
              </div>
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>
              {action === 'reschedule' ? 'Reason for Rescheduling' : action === 'adjourn' ? 'Adjournment Reason' : action === 'complete' ? 'Outcome / Summary' : 'Cancellation Reason'}
            </label>
            <textarea value={reason} onChange={e => setReason(e.target.value)} rows={4} style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 8, color: 'var(--text)', fontSize: 14, resize: 'vertical' }} />
          </div>
        </div>

        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button onClick={onClose} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', cursor: 'pointer', fontWeight: 500 }}>Cancel</button>
          <button onClick={handleSave} disabled={loading} style={{ padding: '10px 20px', background: 'var(--primary)', border: 'none', borderRadius: 8, color: 'white', cursor: loading ? 'default' : 'pointer', fontWeight: 500, opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Saving...' : 'Confirm'}
          </button>
        </div>

      </div>
    </div>
  );
}
"""

with open('frontend/src/components/HearingActionModal.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print("HearingActionModal.tsx created")
