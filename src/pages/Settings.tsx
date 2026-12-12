import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, FileText, DollarSign, Bell, Database, Scale, Users } from 'lucide-react';
import type { AppState, Page } from '../types';
import Courts from './Courts';
import Judges from './Judges';
import Communications from './Communications';

interface Props { state: AppState; onNavigate: (page: Page, id?: string) => void; }

const SECTIONS = [
  { id: 'general', label: 'General', icon: SettingsIcon },
  { id: 'courts', label: 'Courts (Master)', icon: Scale },
  { id: 'judges', label: 'Judges (Master)', icon: Users },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'finance', label: 'Finance', icon: DollarSign },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'communications', label: 'Communications', icon: Bell },
  { id: 'system', label: 'System', icon: Database },
  { id: 'ai', label: 'AI Assistant', icon: Database }, // using Database or some other imported icon
] as const;


const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px', background: 'var(--bg-elevated)',
  border: '1px solid var(--border-medium)', borderRadius: 7, color: 'var(--text)', fontSize: 13
};

export default function Settings({ state }: Props) {
  const [section, setSection] = useState<typeof SECTIONS[number]['id']>('general');
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [settings, setSettings] = useState<any>({
    general: { firmName: '', email: '', phone: '', address: '' },
    documents: { defaultStorageLimit: 10, allowedFormats: '.pdf,.doc,.docx' },
    finance: { currency: 'PKR', taxRate: 0 },
    notifications: { emailAlerts: true, smsAlerts: false },
    system: { autoBackup: true, backupFrequency: 'daily' }
  });
  const [aiConfigured, setAiConfigured] = useState(false);
  const [aiKeyInput, setAiKeyInput] = useState('');
  const [testingAi, setTestingAi] = useState(false);
  const [aiTestResult, setAiTestResult] = useState<{ success: boolean; message: string; latencyMs?: number } | null>(null);

  useEffect(() => {
    window.api.settings.getSettings().then(res => {
      if (res.success && res.data && Array.isArray(res.data)) {
        setSettings((prev: any) => {
          const newSettings = { ...prev };
          res.data.forEach((s: any) => {
            if (s.key && typeof s.key === 'string') {
              const parts = s.key.split('.');
              if (parts.length >= 2) {
                const cat = parts[0];
                const field = parts.slice(1).join('.');
                if (!newSettings[cat]) {
                  newSettings[cat] = {};
                }
                
                let val: any = s.value;
                if (val === 'true') val = true;
                else if (val === 'false') val = false;
                else if (val !== '' && !isNaN(Number(val))) val = Number(val);

                newSettings[cat][field] = val;
              }
            }
          });
          return newSettings;
        });
      }
      setLoading(false);
    });
    if (window.api.ai && window.api.ai.isConfigured) {
      window.api.ai.isConfigured().then((res: any) => setAiConfigured(res));
    }
  }, []);

  const handleChange = (cat: string, field: string, val: any) => {
    setSettings((prev: any) => ({
      ...prev,
      [cat]: { ...prev[cat], [field]: val }
    }));
  };

    const handleSave = async () => {
    try {
      const payload: any[] = [];
      for (const cat in settings) {
        for (const field in settings[cat]) {
          payload.push({
            key: `${cat}.${field}`,
            value: String(settings[cat][field]),
            category: cat
          });
        }
      }
      const res = await window.api.settings.updateSettings(payload);
      if (res.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } else {
        alert('Error saving settings: ' + (typeof res.error === 'string' ? res.error : (res.error as any)?.message || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Error saving settings: ' + err.message);
    }
  };

  if (loading) return <div style={{ padding: '28px 32px' }}>Loading settings...</div>;

  return (
    <div style={{ padding: '28px 32px' }}>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>System Settings</h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Configure your practice management platform</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 18 }}>
        {/* Nav */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '12px 0', height: 'fit-content' }}>
          {SECTIONS.map(s => (
            <button key={s.id} onClick={() => setSection(s.id)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', background: section === s.id ? 'var(--blue-subtle)' : 'transparent', border: 'none', borderLeft: `2px solid ${section === s.id ? 'var(--blue)' : 'transparent'}`, color: section === s.id ? 'var(--blue-light)' : 'var(--text-muted)', cursor: 'pointer', fontSize: 13 }}>
              <s.icon size={15} />{s.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
          <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>{SECTIONS.find(s => s.id === section)?.label}</h2>
            {saved && <span style={{ fontSize: 12, color: 'var(--green)' }}>✓ Saved successfully</span>}
          </div>

          <div style={{ padding: '24px' }}>
            {section === 'general' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Firm Name</label>
                  <input value={settings.general.firmName} onChange={e => handleChange('general', 'firmName', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Contact Email</label>
                  <input type="email" value={settings.general.email} onChange={e => handleChange('general', 'email', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Contact Phone</label>
                  <input value={settings.general.phone} onChange={e => handleChange('general', 'phone', e.target.value)} style={inputStyle} />
                </div>
                <div style={{ gridColumn: '1/-1' }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Office Address</label>
                  <input value={settings.general.address} onChange={e => handleChange('general', 'address', e.target.value)} style={inputStyle} />
                </div>
              </div>
            )}

            {section === 'documents' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16, maxWidth: 400 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Default Storage Limit (GB)</label>
                  <input type="number" value={settings.documents.defaultStorageLimit} onChange={e => handleChange('documents', 'defaultStorageLimit', parseInt(e.target.value) || 0)} style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Allowed Formats (comma separated)</label>
                  <input value={settings.documents.allowedFormats} onChange={e => handleChange('documents', 'allowedFormats', e.target.value)} style={inputStyle} />
                </div>
              </div>
            )}

            {section === 'finance' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16, maxWidth: 400 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Default Currency</label>
                  <select value={settings.finance.currency} onChange={e => handleChange('finance', 'currency', e.target.value)} style={inputStyle}>
                    <option value="PKR">PKR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Default Tax Rate (%)</label>
                  <input type="number" value={settings.finance.taxRate} onChange={e => handleChange('finance', 'taxRate', parseFloat(e.target.value) || 0)} style={inputStyle} />
                </div>
              </div>
            )}

            {section === 'notifications' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text)' }}>
                  <input type="checkbox" checked={settings.notifications.emailAlerts} onChange={e => handleChange('notifications', 'emailAlerts', e.target.checked)} />
                  Enable Email Alerts
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text)' }}>
                  <input type="checkbox" checked={settings.notifications.smsAlerts} onChange={e => handleChange('notifications', 'smsAlerts', e.target.checked)} />
                  Enable SMS Alerts
                </label>
              </div>
            )}

            {section === 'courts' && <Courts />}
            {section === 'judges' && <Judges />}
            {section === 'communications' && <Communications />}

            {section === 'system' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16, maxWidth: 400 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text)' }}>
                  <input type="checkbox" checked={settings.system.autoBackup} onChange={e => handleChange('system', 'autoBackup', e.target.checked)} />
                  Enable Automated Backups
                </label>
                {settings.system.autoBackup && (
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Backup Frequency</label>
                    <select value={settings.system.backupFrequency} onChange={e => handleChange('system', 'backupFrequency', e.target.value)} style={inputStyle}>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                )}
              </div>
            )}

            {section === 'ai' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 440 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div style={{ fontSize: 13, color: 'var(--text)' }}>
                      Status: <span style={{ fontWeight: 600, color: aiConfigured ? 'var(--green)' : 'var(--red)' }}>
                        {aiConfigured ? '🟢 Configured' : '⚠️ Not Configured'}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      Provider: <strong>OpenAI</strong> (deepseek-chat)
                    </div>
                  </div>

                  <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>OpenAI API Key</label>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <input 
                      type="password" 
                      placeholder="sk-..." 
                      value={aiKeyInput} 
                      onChange={e => setAiKeyInput(e.target.value)} 
                      style={{ ...inputStyle, flex: 1 }} 
                    />
                    <button 
                      onClick={async () => {
                        if (window.api.ai && window.api.ai.setApiKey) {
                          const res = await window.api.ai.setApiKey(aiKeyInput);
                          if (res.success) {
                            setAiConfigured(true);
                            setAiKeyInput('');
                            setSaved(true);
                            setAiTestResult(null);
                            setTimeout(() => setSaved(false), 2000);
                          } else {
                            alert('Failed to save API key');
                          }
                        } else {
                          alert('AI API not available offline');
                        }
                      }} 
                      style={{ padding: '9px 16px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}
                    >
                      Save Key
                    </button>
                  </div>

                  <div style={{ marginTop: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
                    <button
                      disabled={!aiConfigured || testingAi}
                      onClick={async () => {
                        setTestingAi(true);
                        setAiTestResult(null);
                        try {
                          if (window.api?.ai?.testConnection) {
                            const res = await window.api.ai.testConnection();
                            const resData = (res as any)?.data || res;
                            setAiTestResult(resData);
                          }
                        } catch (err: any) {
                          setAiTestResult({ success: false, message: err?.message || 'Connection test failed.' });
                        } finally {
                          setTestingAi(false);
                        }
                      }}
                      style={{
                        padding: '8px 14px', background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)',
                        borderRadius: 7, color: (!aiConfigured || testingAi) ? 'var(--text-faint)' : 'var(--text)',
                        cursor: (!aiConfigured || testingAi) ? 'not-allowed' : 'pointer', fontSize: 12, fontWeight: 500
                      }}
                    >
                      {testingAi ? 'Testing Connection...' : '⚡ Test Connection'}
                    </button>

                    {aiTestResult && (
                      <span style={{
                        fontSize: 12,
                        color: aiTestResult.success ? 'var(--green)' : '#f87171'
                      }}>
                        {aiTestResult.success 
                          ? `✓ Connected (${aiTestResult.latencyMs || 0}ms)` 
                          : `✗ ${aiTestResult.message}`}
                      </span>
                    )}
                  </div>

                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>
                    API keys are securely encrypted at rest. LexPro queries OpenAI only for authorized operational context requests.
                  </p>
                </div>
              </div>
            )}

            {!['courts', 'judges', 'communications', 'ai'].includes(section) && (
              <div style={{ marginTop: 32, display: 'flex', gap: 10 }}>

                <button onClick={handleSave} style={{ padding: '9px 20px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>Save Changes</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
