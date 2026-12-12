import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, MessageSquare, Save, X } from 'lucide-react';
import type { MessageTemplate } from '../types';

export default function Communications() {
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<Partial<MessageTemplate>>({
    name: '', category: 'reminder', body: '', isActive: true
  });

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    const res = await window.api.communications.listTemplates();
    if (res.success && res.data) setTemplates(res.data);
    setLoading(false);
  };

  const handleSave = async () => {
    if (editingId === 'new') {
      await window.api.communications.createTemplate(formData);
    } else if (editingId) {
      await window.api.communications.updateTemplate(editingId, formData);
    }
    setEditingId(null);
    fetchTemplates();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this template?')) {
      await window.api.communications.deleteTemplate(id);
      fetchTemplates();
    }
  };

  if (loading) return <div>Loading templates...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 500, color: 'var(--text)' }}>Message Templates</h3>
        <button 
          onClick={() => { setEditingId('new'); setFormData({ name: '', category: 'reminder', body: '', isActive: true }); }}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'var(--blue)', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}>
          <Plus size={14} /> New Template
        </button>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {templates.map(t => (
          <div key={t.id} style={{ border: '1px solid var(--border)', borderRadius: '6px', padding: 16 }}>
            {editingId === t.id ? (
              <div style={{ display: 'grid', gap: 12 }}>
                <input 
                  value={formData.name || ''} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="Template Name"
                  style={{ padding: '6px 10px', border: '1px solid var(--border)', borderRadius: 4, width: '100%' }}
                />
                <select 
                  value={formData.category || 'reminder'}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  style={{ padding: '6px 10px', border: '1px solid var(--border)', borderRadius: 4, width: '100%' }}
                >
                  <option value="reminder">Reminder</option>
                  <option value="update">Update</option>
                  <option value="invoice">Invoice</option>
                  <option value="marketing">Marketing</option>
                </select>
                <textarea 
                  value={formData.body || ''}
                  onChange={e => setFormData({...formData, body: e.target.value})}
                  placeholder="Message Content (use {{variable}} syntax)"
                  style={{ padding: '6px 10px', border: '1px solid var(--border)', borderRadius: 4, width: '100%', minHeight: 80, fontFamily: 'monospace' }}
                />
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                  <button onClick={() => setEditingId(null)} style={{ padding: '6px 12px', cursor: 'pointer', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 4 }}>Cancel</button>
                  <button onClick={handleSave} style={{ padding: '6px 12px', cursor: 'pointer', background: 'var(--blue)', color: 'white', border: 'none', borderRadius: 4 }}>Save</button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{t.name} <span style={{ fontSize: 11, padding: '2px 6px', background: 'var(--bg-elevated)', borderRadius: '6px', color: 'var(--text-muted)' }}>{t.category}</span></h4>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => { setEditingId(t.id); setFormData(t); }} style={{ padding: 4, cursor: 'pointer', background: 'transparent', border: 'none', color: 'var(--text-muted)' }}><Edit2 size={14} /></button>
                    <button onClick={() => handleDelete(t.id)} style={{ padding: 4, cursor: 'pointer', background: 'transparent', border: 'none', color: 'var(--red)' }}><Trash2 size={14} /></button>
                  </div>
                </div>
                <div style={{ padding: 12, background: 'var(--bg-elevated)', borderRadius: 6, fontSize: 13, fontFamily: 'monospace', whiteSpace: 'pre-wrap', color: 'var(--text)' }}>
                  {t.body}
                </div>
              </div>
            )}
          </div>
        ))}
        {editingId === 'new' && (
          <div style={{ border: '1px solid var(--blue)', borderRadius: '6px', padding: 16, display: 'grid', gap: 12 }}>
            <input 
              value={formData.name || ''} 
              onChange={e => setFormData({...formData, name: e.target.value})}
              placeholder="Template Name"
              style={{ padding: '6px 10px', border: '1px solid var(--border)', borderRadius: 4, width: '100%' }}
            />
            <select 
              value={formData.category || 'reminder'}
              onChange={e => setFormData({...formData, category: e.target.value})}
              style={{ padding: '6px 10px', border: '1px solid var(--border)', borderRadius: 4, width: '100%' }}
            >
              <option value="reminder">Reminder</option>
              <option value="update">Update</option>
              <option value="invoice">Invoice</option>
              <option value="marketing">Marketing</option>
            </select>
            <textarea 
              value={formData.body || ''}
              onChange={e => setFormData({...formData, body: e.target.value})}
              placeholder="Message Content (use {{variable}} syntax)"
              style={{ padding: '6px 10px', border: '1px solid var(--border)', borderRadius: 4, width: '100%', minHeight: 80, fontFamily: 'monospace' }}
            />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setEditingId(null)} style={{ padding: '6px 12px', cursor: 'pointer', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 4 }}>Cancel</button>
              <button onClick={handleSave} style={{ padding: '6px 12px', cursor: 'pointer', background: 'var(--blue)', color: 'white', border: 'none', borderRadius: 4 }}>Save Template</button>
            </div>
          </div>
        )}
        {templates.length === 0 && editingId !== 'new' && (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, border: '1px dashed var(--border)', borderRadius: '6px' }}>
            No message templates found. Create one to get started.
          </div>
        )}
      </div>
    </div>
  );
}
