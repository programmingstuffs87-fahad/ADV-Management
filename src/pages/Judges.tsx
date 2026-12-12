import { useState, useEffect } from 'react';
import type { Judge, Court } from '../types';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export default function Judges() {
  const [judges, setJudges] = useState<Judge[]>([]);
  const [courts, setCourts] = useState<Court[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Judge>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [jRes, cRes] = await Promise.all([
      window.api.judges.list(),
      window.api.courts.list()
    ]);
    if (jRes.success && jRes.data) setJudges(jRes.data);
    if (cRes.success && cRes.data) setCourts(cRes.data);
    setLoading(false);
  };

  const handleSave = async () => {
    if (editingId === 'new') {
      const res = await window.api.judges.create({ ...formData, status: formData.status || 'active' });
      if (res.success) {
        setEditingId(null);
        loadData();
      }
    } else if (editingId) {
      const res = await window.api.judges.update(editingId, formData);
      if (res.success) {
        setEditingId(null);
        loadData();
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this judge?')) {
      await window.api.judges.delete(id);
      loadData();
    }
  };

  if (loading) return <div>Loading judges...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600 }}>Manage Judges</h3>
        <button onClick={() => { setEditingId('new'); setFormData({ name: '', designation: '', courtId: '', status: 'active' }); }} style={{ background: 'var(--blue)', color: 'white', border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
          <Plus size={14} /> Add Judge
        </button>
      </div>

      {editingId && (
        <div style={{ background: 'var(--bg-elevated)', padding: 16, borderRadius: '6px', marginBottom: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <input placeholder="Judge Name" value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: 8, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 4, color: 'white' }} />
            <input placeholder="Designation" value={formData.designation || ''} onChange={e => setFormData({ ...formData, designation: e.target.value })} style={{ width: '100%', padding: 8, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 4, color: 'white' }} />
            <select value={formData.courtId || ''} onChange={e => setFormData({ ...formData, courtId: e.target.value })} style={{ width: '100%', padding: 8, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 4, color: 'white' }}>
              <option value="">Select Court</option>
              {courts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={formData.status || 'active'} onChange={e => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })} style={{ width: '100%', padding: 8, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 4, color: 'white' }}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handleSave} style={{ background: 'var(--blue)', color: 'white', border: 'none', padding: '6px 12px', borderRadius: 4, cursor: 'pointer' }}>Save</button>
            <button onClick={() => setEditingId(null)} style={{ background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border)', padding: '6px 12px', borderRadius: 4, cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {judges.map(j => {
          const c = courts.find(c => c.id === j.courtId);
          return (
            <div key={j.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-elevated)', padding: '10px 14px', borderRadius: 6, border: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>{j.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{j.designation} • {c?.name || j.courtName || 'No Court'} • {j.status}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => { setEditingId(j.id); setFormData(j); }} style={{ background: 'transparent', border: 'none', color: 'var(--blue-light)', cursor: 'pointer', padding: 4 }}><Edit2 size={14} /></button>
                <button onClick={() => handleDelete(j.id)} style={{ background: 'transparent', border: 'none', color: 'var(--red)', cursor: 'pointer', padding: 4 }}><Trash2 size={14} /></button>
              </div>
            </div>
          );
        })}
        {judges.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: 20 }}>No judges found</div>}
      </div>
    </div>
  );
}
