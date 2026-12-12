import React, { useState, useEffect } from 'react';
import { X, Send, Phone } from 'lucide-react';
import type { MessageTemplate } from '../types';

interface SendWhatsAppModalProps {
  onClose: () => void;
  clientId: string;
  caseId?: string;
}

export default function SendWhatsAppModal({ onClose, clientId, caseId }: SendWhatsAppModalProps) {
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [preparing, setPreparing] = useState(false);

  useEffect(() => {
    window.api.communications.listTemplates().then(res => {
      if (res.success && res.data) {
        setTemplates(res.data);
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (selectedTemplateId) {
      setPreparing(true);
      window.api.communications.prepare(clientId, selectedTemplateId, caseId)
        .then(res => {
          setMessageText(res || '');
          setPreparing(false);
        })
        .catch(err => {
          console.error(err);
          setPreparing(false);
        });
    } else {
      setMessageText('');
    }
  }, [selectedTemplateId, clientId, caseId]);

  const handleSend = async () => {
    if (!messageText) return;
    
    try {
      const url = await window.api.communications.logWhatsApp(clientId, caseId, messageText);
      if (url) {
        window.open(url, '_blank');
        onClose();
      }
    } catch (error) {
      console.error('Failed to log WhatsApp', error);
      alert('Failed to send WhatsApp message');
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
      <div style={{ background: 'var(--bg-card)', width: '100%', maxWidth: 500, borderRadius: '6px', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Phone size={18} style={{ color: '#25D366' }} />
            Send WhatsApp
          </h2>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
        </div>

        <div style={{ padding: 20, overflowY: 'auto' }}>
          {loading ? (
            <div>Loading templates...</div>
          ) : (
            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Message Template</label>
                <select 
                  value={selectedTemplateId} 
                  onChange={e => setSelectedTemplateId(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6 }}
                >
                  <option value="">-- Select Template --</option>
                  {templates.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.category})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Message Content (Editable)</label>
                <textarea 
                  value={messageText} 
                  onChange={e => setMessageText(e.target.value)}
                  placeholder={preparing ? 'Preparing message...' : 'Type your message here...'}
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 6, minHeight: 120, fontFamily: 'inherit', resize: 'vertical' }}
                  disabled={preparing}
                />
              </div>
            </div>
          )}
        </div>

        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: 12, background: 'var(--bg-elevated)' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', border: '1px solid var(--border)', borderRadius: 6, background: 'transparent', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button 
            onClick={handleSend}
            disabled={!messageText || preparing}
            style={{ padding: '8px 16px', border: 'none', borderRadius: 6, background: '#25D366', color: 'white', cursor: (!messageText || preparing) ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6, opacity: (!messageText || preparing) ? 0.6 : 1 }}
          >
            <Send size={15} />
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
