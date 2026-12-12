import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import type { Client } from '../types';

interface CreateClientModalProps {
  onClose: () => void;
  onSaved: (clientId?: string) => void;
}

export function CreateClientModal({ onClose, onSaved }: CreateClientModalProps) {
  const [createForm, setCreateForm] = useState<Partial<Client>>({ type: 'individual', status: 'active' });
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});
  const [createLoading, setCreateLoading] = useState(false);
  const [duplicateWarnings, setDuplicateWarnings] = useState<any[]>([]);

  const handleCreateChange = (field: string, value: string) => {
    setCreateForm(prev => ({ ...prev, [field]: value }));
    if (createErrors[field]) {
      setCreateErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!createForm.name) errors.name = 'Name is required';
    if (!createForm.type) errors.type = 'Type is required';
    
    if (Object.keys(errors).length > 0) {
      setCreateErrors(errors);
      return;
    }

    setCreateLoading(true);
    try {
      if (duplicateWarnings.length === 0) {
        const check = await (window as any).api.clients.checkDuplicates({
          name: createForm.name,
          cnic: createForm.cnic,
          phone: createForm.phone,
          email: createForm.email,
          whatsapp: createForm.whatsapp
        });
        if (check && check.duplicates && check.duplicates.length > 0) {
          setDuplicateWarnings(check.duplicates);
          setCreateLoading(false);
          return;
        }
      }

      const res = await (window as any).api.clients.create(createForm);
      if (res.success) {
        onSaved(res.data?.id);
      } else {
        onSaved();
      }
      onClose();
    } catch (err) {
      console.error(err);
      setCreateErrors({ submit: 'Failed to create client' });
    }
    setCreateLoading(false);
  };

  return (
    <div style={{ 
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div style={{ 
        backgroundColor: 'var(--bg-card)', borderRadius: '6px', width: '100%', maxWidth: '800px',
        maxHeight: '90vh', display: 'flex', flexDirection: 'column', border: '1px solid var(--border)'
      }}>
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '18px' }}>Add New Client</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '20px' }}>&times;</button>
        </div>
        
        <div style={{ padding: '20px', overflowY: 'auto', flex: 1 }}>
          {duplicateWarnings.length > 0 && (
            <div style={{ backgroundColor: 'var(--amber-subtle)', padding: '12px', borderRadius: '7px', marginBottom: '20px', border: '1px solid var(--amber)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--amber)', fontWeight: 600, marginBottom: '8px' }}>
                <AlertTriangle size={16} /> Potential Duplicates Found
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text)' }}>
                {duplicateWarnings.map((w, i) => <div key={i}>• {w.name} ({w.clientNumber})</div>)}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>Click Save again to proceed anyway.</div>
            </div>
          )}

          <form id="create-client-form" onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <fieldset style={{ border: '1px solid var(--border)', borderRadius: '7px', padding: '16px', margin: 0 }}>
              <legend style={{ padding: '0 8px', fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Basic Information</legend>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Name *</label>
                  <input type="text" value={createForm.name || ''} onChange={e => handleCreateChange('name', e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: `1px solid ${createErrors.name ? 'red' : 'var(--border)'}`, backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} />
                  {createErrors.name && <span style={{ color: 'red', fontSize: '11px' }}>{createErrors.name}</span>}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Type *</label>
                  <select value={createForm.type || 'individual'} onChange={e => handleCreateChange('type', e.target.value as any)}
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
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Father/Husband Name</label>
                  <input type="text" value={createForm.fatherOrHusbandName || ''} onChange={e => handleCreateChange('fatherOrHusbandName', e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Gender</label>
                  <select value={createForm.gender || ''} onChange={e => handleCreateChange('gender', e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }}>
                    <option value="">Select...</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Date of Birth</label>
                  <input type="date" value={createForm.dateOfBirth || ''} onChange={e => handleCreateChange('dateOfBirth', e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>CNIC</label>
                  <input type="text" value={createForm.cnic || ''} onChange={e => handleCreateChange('cnic', e.target.value)} placeholder="00000-0000000-0"
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)', fontFamily: 'var(--font-mono)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Passport Number</label>
                  <input type="text" value={createForm.passportNumber || ''} onChange={e => handleCreateChange('passportNumber', e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)', fontFamily: 'var(--font-mono)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Nationality</label>
                  <input type="text" value={createForm.nationality || ''} onChange={e => handleCreateChange('nationality', e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} />
                </div>
              </div>
            </fieldset>

            <fieldset style={{ border: '1px solid var(--border)', borderRadius: '7px', padding: '16px', margin: 0 }}>
              <legend style={{ padding: '0 8px', fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Contact</legend>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Phone</label>
                  <input type="text" value={createForm.phone || ''} onChange={e => handleCreateChange('phone', e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)', fontFamily: 'var(--font-mono)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>WhatsApp</label>
                  <input type="text" value={createForm.whatsapp || ''} onChange={e => handleCreateChange('whatsapp', e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)', fontFamily: 'var(--font-mono)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Email</label>
                  <input type="email" value={createForm.email || ''} onChange={e => handleCreateChange('email', e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Preferred Comm.</label>
                  <select value={createForm.preferredCommunication || ''} onChange={e => handleCreateChange('preferredCommunication', e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }}>
                    <option value="">Select...</option>
                    <option value="phone">Phone</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Email</option>
                    <option value="sms">SMS</option>
                  </select>
                </div>
              </div>
            </fieldset>

            <fieldset style={{ border: '1px solid var(--border)', borderRadius: '7px', padding: '16px', margin: 0 }}>
              <legend style={{ padding: '0 8px', fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Address</legend>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Current Address</label>
                  <input type="text" value={createForm.address || ''} onChange={e => handleCreateChange('address', e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>City</label>
                  <input type="text" value={createForm.city || ''} onChange={e => handleCreateChange('city', e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text)' }}>Province</label>
                  <input type="text" value={createForm.province || ''} onChange={e => handleCreateChange('province', e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }} />
                </div>
              </div>
            </fieldset>
          </form>
        </div>
        
        <div style={{ padding: '20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: 'var(--bg-elevated)', borderRadius: '0 0 10px 10px' }}>
          <button 
            onClick={onClose}
            style={{ padding: '8px 16px', borderRadius: '7px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text)', cursor: 'pointer', fontWeight: 500 }}
          >
            Cancel
          </button>
          <button 
            type="submit" form="create-client-form" disabled={createLoading}
            style={{ padding: '8px 16px', borderRadius: '7px', border: 'none', backgroundColor: 'var(--blue)', color: 'white', cursor: createLoading ? 'not-allowed' : 'pointer', fontWeight: 500, opacity: createLoading ? 0.7 : 1 }}
          >
            {createLoading ? 'Saving...' : duplicateWarnings.length > 0 ? 'Save Anyway' : 'Save Client'}
          </button>
        </div>
      </div>
    </div>
  );
}
