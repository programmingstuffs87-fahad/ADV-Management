import os
import re

path = 'frontend/src/pages/Finance.tsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the input fields with selects
content = re.sub(
    r'<label.*?>Client ID</label>\s*<input.*?value=\{formData\.clientId\}.*?/>',
    r"""<label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Client *</label>
          <select required value={formData.clientId} onChange={e => setFormData({...formData, clientId: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }}>
            <option value="">-- Select Client --</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name} ({c.clientNumber})</option>)}
          </select>""",
    content
)

content = re.sub(
    r'<label.*?>Case ID \(Optional\)</label>\s*<input.*?value=\{formData\.caseId \|\| \'\'\}.*?/>',
    r"""<label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Case (Optional)</label>
          <select value={formData.caseId || ''} onChange={e => setFormData({...formData, caseId: e.target.value})} disabled={!formData.clientId} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }}>
            <option value="">-- No Case --</option>
            {cases.map(c => <option key={c.id} value={c.id}>{c.caseNumber} - {c.title}</option>)}
          </select>""",
    content
)

# Insert the clients/cases state and useEffects
state_code = """  const [clients, setClients] = useState<any[]>([]);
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
"""

content = re.sub(
    r'(const \[formData, setFormData\] = useState<any>\(.*?\);)',
    r'\1\n\n' + state_code,
    content,
    flags=re.DOTALL
)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Regex patch applied to Finance.tsx")
