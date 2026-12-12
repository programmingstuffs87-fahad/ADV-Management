import os
import re

path = 'frontend/src/pages/Finance.tsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace InvoiceForm in Finance.tsx
old_invoice_form = """function InvoiceForm({ initialData, onSave, onCancel }: { initialData: any, onSave: (d: any) => void, onCancel: () => void }) {
  const [formData, setFormData] = useState<any>(initialData || {
    clientId: '',
    caseId: '',
    invoiceNumber: '',
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: new Date().toISOString().split('T')[0],
    status: 'draft',
    notes: '',
    items: [{ description: '', quantity: 1, unitPrice: 0, lineTotal: 0 }]
  });

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    if (field === 'quantity' || field === 'unitPrice') {
      newItems[index].lineTotal = Number(newItems[index].quantity || 0) * Number(newItems[index].unitPrice || 0);
    }
    setFormData({ ...formData, items: newItems });
  };

  const addItem = () => {
    setFormData({ ...formData, items: [...formData.items, { description: '', quantity: 1, unitPrice: 0, lineTotal: 0 }] });
  };

  const removeItem = (index: number) => {
    setFormData({ ...formData, items: formData.items.filter((_: any, i: number) => i !== index) });
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Client ID</label>
          <input required value={formData.clientId} onChange={e => setFormData({...formData, clientId: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Case ID (Optional)</label>
          <input value={formData.caseId || ''} onChange={e => setFormData({...formData, caseId: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Issue Date</label>
          <input type="date" required value={formData.issueDate} onChange={e => setFormData({...formData, issueDate: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Due Date</label>
          <input type="date" required value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Status</label>
          <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }}>
            {['draft', 'issued', 'partially-paid', 'paid', 'overdue', 'void', 'cancelled'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>"""

new_invoice_form = """function InvoiceForm({ initialData, onSave, onCancel }: { initialData: any, onSave: (d: any) => void, onCancel: () => void }) {
  const [formData, setFormData] = useState<any>(initialData || {
    clientId: '',
    caseId: '',
    invoiceNumber: '',
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: new Date().toISOString().split('T')[0],
    status: 'draft',
    notes: '',
    items: [{ description: '', quantity: 1, unitPrice: 0, lineTotal: 0 }]
  });
  
  const [clients, setClients] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);

  useEffect(() => {
    window.api.clients.list({ limit: 1000 }).then((res: any) => {
      if (res.success && res.data) setClients(res.data);
    });
  }, []);

  useEffect(() => {
    if (formData.clientId) {
      window.api.cases.list({ clientId: formData.clientId, limit: 1000 }).then((res: any) => {
        if (res.success && res.data) {
          setCases(res.data);
          // Auto clear case if not in list
          if (formData.caseId && !res.data.find((c: any) => c.id === formData.caseId)) {
            setFormData({ ...formData, caseId: '' });
          }
        }
      });
    } else {
      setCases([]);
      setFormData({ ...formData, caseId: '' });
    }
  }, [formData.clientId]);

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    if (field === 'quantity' || field === 'unitPrice') {
      newItems[index].lineTotal = Number(newItems[index].quantity || 0) * Number(newItems[index].unitPrice || 0);
    }
    setFormData({ ...formData, items: newItems });
  };

  const addItem = () => {
    setFormData({ ...formData, items: [...formData.items, { description: '', quantity: 1, unitPrice: 0, lineTotal: 0 }] });
  };

  const removeItem = (index: number) => {
    setFormData({ ...formData, items: formData.items.filter((_: any, i: number) => i !== index) });
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Client *</label>
          <select required value={formData.clientId} onChange={e => setFormData({...formData, clientId: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }}>
            <option value="">-- Select Client --</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name} ({c.clientNumber})</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Case (Optional)</label>
          <select value={formData.caseId || ''} onChange={e => setFormData({...formData, caseId: e.target.value})} disabled={!formData.clientId} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }}>
            <option value="">-- No Case --</option>
            {cases.map(c => <option key={c.id} value={c.id}>{c.caseNumber} - {c.title}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Issue Date</label>
          <input type="date" required value={formData.issueDate} onChange={e => setFormData({...formData, issueDate: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Due Date</label>
          <input type="date" required value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Status</label>
          <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }}>
            {['draft', 'issued', 'partially-paid', 'paid', 'overdue', 'void', 'cancelled'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>"""

if old_invoice_form in content:
    content = content.replace(old_invoice_form, new_invoice_form)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Patched Finance.tsx successfully.")
else:
    print("Could not find the target code in Finance.tsx.")
