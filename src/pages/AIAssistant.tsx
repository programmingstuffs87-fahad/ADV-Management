import { useState, useRef, useEffect, useCallback } from 'react';
import { Bot, Send, RefreshCw, Copy, Plus, MessageSquare, ChevronRight, Trash2, ArrowUpRight, ShieldAlert, Sparkles } from 'lucide-react';
import type { AppState, Page } from '../types';

interface Props { state: AppState; onNavigate: (page: Page, id?: string) => void; }

interface SourceReference {
  type: 'case' | 'client' | 'hearing' | 'task' | 'document';
  id: string;
  label: string;
  route?: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  sourceReferences?: SourceReference[];
  usageTokens?: number;
  createdAt: string;
}

interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  caseId?: string | null;
  clientId?: string | null;
}

export default function AIAssistant({ state, onNavigate }: Props) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Check if AI is configured on mount
  useEffect(() => {
    if (window.api?.ai?.isConfigured) {
      window.api.ai.isConfigured()
        .then((res: any) => {
          const isConf = typeof res === 'boolean' ? res : !!res?.data;
          setConfigured(isConf);
        })
        .catch(() => setConfigured(false));
    } else {
      setConfigured(false);
    }
  }, []);

  // Load conversations list
  const loadConversations = useCallback(async () => {
    if (!window.api?.ai?.getConversations) return;
    try {
      const res = await window.api.ai.getConversations();
      const list = Array.isArray(res) ? res : res?.data;
      if (Array.isArray(list)) setConversations(list);
    } catch {
      // Ignored non-fatal
    }
  }, []);

  useEffect(() => { loadConversations(); }, [loadConversations]);

  // Load message history when active conversation changes
  const selectConversation = useCallback(async (convId: string) => {
    setActiveConvId(convId);
    setError(null);
    setLoadingMessages(true);

    try {
      if (window.api?.ai?.getMessages) {
        const res = await window.api.ai.getMessages(convId);
        const msgs = Array.isArray(res) ? res : res?.data;
        if (Array.isArray(msgs)) {
          setMessages(msgs);
        } else {
          setMessages([]);
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load conversation history.');
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const startNewConversation = () => {
    setActiveConvId(null);
    setMessages([]);
    setError(null);
  };

  const deleteConversation = async (e: React.MouseEvent, convId: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this conversation?')) return;

    try {
      if (window.api?.ai?.deleteConversation) {
        await window.api.ai.deleteConversation(convId);
        setConversations(prev => prev.filter(c => c.id !== convId));
        if (activeConvId === convId) {
          startNewConversation();
        }
      }
    } catch (err: any) {
      alert('Failed to delete conversation: ' + (err?.message || 'Unknown error'));
    }
  };

  const send = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setInput('');
    setError(null);

    // Optimistically add user message to UI
    const tempUserMsg: Message = {
      id: 'temp-' + Date.now(),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      if (!window.api?.ai?.chat) throw new Error('AI service not available.');
      const res = await window.api.ai.chat(activeConvId, text, {});
      const result = res?.data || res;

      if (result && result.conversationId && result.content) {
        if (!activeConvId) {
          setActiveConvId(result.conversationId);
          await loadConversations();
        }

        setMessages(prev => {
          const withoutTemp = prev.filter(m => m.id !== tempUserMsg.id);
          return [
            ...withoutTemp,
            {
              id: 'user-' + result.conversationId + Date.now(),
              role: 'user',
              content: text,
              createdAt: new Date().toISOString()
            },
            {
              id: result.messageId || 'ai-' + Date.now(),
              role: 'assistant',
              content: result.content,
              sourceReferences: result.sources || [],
              usageTokens: result.usageTokens,
              createdAt: new Date().toISOString()
            },
          ];
        });
      } else {
        throw new Error('Invalid response received from AI service.');
      }
    } catch (e: any) {
      setMessages(prev => prev.filter(m => m.id !== tempUserMsg.id));
      const raw = e?.message || '';
      const errMsg = raw.includes('API key') || raw.includes('api_key')
        ? 'OpenAI API key is not configured or invalid. Go to Settings → AI Assistant to verify your key.'
        : raw.includes('rate limit') || raw.includes('quota')
          ? 'OpenAI quota or rate limit exceeded. Please verify your provider account balance.'
          : raw.includes('network') || raw.includes('fetch')
            ? 'Network error. LexPro AI service is unreachable. Core LexPro features remain operational offline.'
            : (raw || 'AI request failed. Please try again.');
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const copyText = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(msgId);
      setTimeout(() => setCopiedId(null), 2000);
    }).catch(() => {});
  };

  const handleSourceClick = (ref: SourceReference) => {
    if (ref.type === 'case' && ref.id) {
      onNavigate('cases', ref.id);
    } else if (ref.type === 'client' && ref.id) {
      onNavigate('clients', ref.id);
    } else if (ref.type === 'hearing') {
      onNavigate('hearings');
    } else if (ref.type === 'task') {
      onNavigate('tasks');
    } else if (ref.type === 'document') {
      onNavigate('documents');
    }
  };

  const renderContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      // Bold rendering
      const parts = line.split(/\*\*(.*?)\*\*/g);
      const isBullet = line.trim().startsWith('•') || line.trim().startsWith('*') || line.trim().startsWith('-');
      return (
        <div key={i} style={{ minHeight: '1.2em', paddingLeft: isBullet ? 14 : 0, textIndent: isBullet ? -14 : 0 }}>
          {parts.map((p, j) => j % 2 === 1 ? <strong key={j} style={{ color: 'var(--text)', fontWeight: 600 }}>{p}</strong> : p)}
        </div>
      );
    });
  };

  if (configured === null) {
    return (
      <div style={{ padding: '40px 32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
        Checking LexPro AI configuration...
      </div>
    );
  }

  return (
    <div style={{ padding: '24px 32px', height: 'calc(100vh - 56px)', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', gap: 0 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 600, color: 'var(--text)', margin: 0 }}>
              LexPro AI Workspace
            </h1>
            <span style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5, background: 'var(--violet-subtle)', color: 'var(--violet-light)', padding: '2px 8px', borderRadius: '6px', fontWeight: 600 }}>
              Practice Intelligence
            </span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
            Authorized operational intelligence across cases, hearings, tasks, clients, and documents
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {configured ? (
            <span style={{ fontSize: 11, background: 'var(--green-subtle)', color: 'var(--green)', padding: '4px 10px', borderRadius: '6px', border: '1px solid rgba(16,185,129,0.25)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)' }} />
              OpenAI Connected
            </span>
          ) : (
            <button
              onClick={() => onNavigate('settings')}
              style={{
                fontSize: 11, background: 'rgba(239,68,68,0.1)', color: '#f87171',
                padding: '5px 12px', borderRadius: '6px', border: '1px solid rgba(239,68,68,0.25)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5
              }}
            >
              <ShieldAlert size={12} /> Configure API Key
            </button>
          )}
        </div>
      </div>

      {/* Unconfigured Alert Banner */}
      {!configured && (
        <div style={{
          background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)',
          borderRadius: '6px', padding: '12px 16px', marginBottom: 14, fontSize: 13,
          color: 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
        }}>
          <div>
            <strong style={{ color: '#f87171' }}>AI Assistant requires configuration.</strong> OpenAI API key is not currently set.
            All other LexPro modules (Cases, Hearings, Finance, Documents) continue to operate normally offline.
          </div>
          <button
            onClick={() => onNavigate('settings')}
            style={{
              padding: '6px 14px', background: 'var(--blue)', color: 'white', border: 'none',
              borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4
            }}
          >
            Go to Settings <ArrowUpRight size={13} />
          </button>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '260px 1fr', gap: 16, minHeight: 0 }}>
        {/* Sidebar: Conversations */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)' }}>
            <button
              onClick={startNewConversation}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                padding: '9px 12px', background: 'var(--violet)', border: 'none', borderRadius: 7,
                color: 'white', cursor: 'pointer', fontSize: 12, fontWeight: 500
              }}
            >
              <Plus size={14} /> New Conversation
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
            {conversations.length === 0 ? (
              <div style={{ padding: '24px 8px', fontSize: 12, color: 'var(--text-faint)', textAlign: 'center' }}>
                No prior conversations found
              </div>
            ) : (
              conversations.map(c => (
                <div
                  key={c.id}
                  onClick={() => selectConversation(c.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '9px 10px',
                    background: activeConvId === c.id ? 'var(--violet-subtle)' : 'transparent',
                    border: activeConvId === c.id ? '1px solid rgba(124,58,237,0.25)' : '1px solid transparent',
                    borderRadius: 7, color: activeConvId === c.id ? 'var(--violet-light)' : 'var(--text-muted)',
                    cursor: 'pointer', fontSize: 12, marginBottom: 3, group: 'conversation-item'
                  } as any}
                >
                  <MessageSquare size={13} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                    {c.title}
                  </span>
                  <button
                    onClick={(e) => deleteConversation(e, c.id)}
                    title="Delete conversation"
                    style={{
                      background: 'transparent', border: 'none', color: 'var(--text-faint)',
                      cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center'
                    }}
                  >
                    <Trash2 size={12} />
                  </button>
                  {activeConvId === c.id && <ChevronRight size={12} />}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Main Chat Panel */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Messages Area */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px 8px' }}>
            {loadingMessages ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: 13 }}>
                Loading conversation messages...
              </div>
            ) : messages.filter(m => m.role !== 'system').length === 0 && !loading ? (
              <div style={{ textAlign: 'center', padding: '36px 20px' }}>
                <div style={{
                  width: 56, height: 56, borderRadius: '50%', background: 'var(--violet-subtle)',
                  border: '1px solid rgba(124,58,237,0.25)', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', margin: '0 auto 16px'
                }}>
                  <Bot size={24} style={{ color: 'var(--violet-light)' }} />
                </div>
                <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>
                  {activeConvId ? 'Active Conversation' : 'Welcome to LexPro AI Workspace'}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, maxWidth: 440, margin: '0 auto 20px' }}>
                  Ask questions regarding active litigation, upcoming hearings, task deadlines, client details, or financial standing. Context is dynamically retrieved based on your RBAC permissions.
                </div>

                {configured && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', maxWidth: 600, margin: '0 auto' }}>
                    {[
                      'Summarize my active cases',
                      'What hearings are scheduled this week?',
                      'Show overdue and pending tasks',
                      'What is our current financial overview?'
                    ].map(promptChip => (
                      <button
                        key={promptChip}
                        onClick={() => send(promptChip)}
                        style={{
                          padding: '8px 14px', background: 'var(--bg-elevated)',
                          border: '1px solid var(--border)', borderRadius: 20,
                          color: 'var(--text)', cursor: 'pointer', fontSize: 12,
                          display: 'flex', alignItems: 'center', gap: 5
                        }}
                      >
                        <Sparkles size={11} style={{ color: 'var(--violet-light)' }} /> {promptChip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {messages.filter(m => m.role !== 'system').map((msg, i) => (
              <div key={msg.id || i} style={{ marginBottom: 20, display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: 10 }}>
                {msg.role === 'assistant' && (
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%', background: 'var(--violet-subtle)',
                    border: '1px solid rgba(124,58,237,0.25)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', flexShrink: 0, marginTop: 2
                  }}>
                    <Bot size={14} style={{ color: 'var(--violet-light)' }} />
                  </div>
                )}

                <div style={{ maxWidth: '80%' }}>
                  {msg.role === 'assistant' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--violet-light)', letterSpacing: 0.3 }}>
                        LEXPRO ASSISTANT
                      </span>
                      {msg.usageTokens ? (
                        <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>
                          • {msg.usageTokens} tokens
                        </span>
                      ) : null}
                    </div>
                  )}

                  <div style={{
                    padding: '12px 16px',
                    borderRadius: msg.role === 'user' ? '12px 12px 2px 12px' : '2px 12px 12px 12px',
                    background: msg.role === 'user' ? 'var(--blue)' : 'var(--bg-elevated)',
                    border: msg.role === 'assistant' ? '1px solid var(--border)' : 'none',
                    color: msg.role === 'user' ? 'white' : 'var(--text)', fontSize: 13, lineHeight: 1.7,
                  }}>
                    {msg.role === 'assistant' ? renderContent(msg.content) : msg.content}
                  </div>

                  {/* Clickable Source References */}
                  {msg.role === 'assistant' && msg.sourceReferences && msg.sourceReferences.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                      <span style={{ fontSize: 10, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: 0.5, alignSelf: 'center', marginRight: 2 }}>
                        Sources:
                      </span>
                      {msg.sourceReferences.map((ref, sIdx) => (
                        <button
                          key={sIdx}
                          onClick={() => handleSourceClick(ref)}
                          title={`Navigate to ${ref.label}`}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 4, padding: '3px 8px',
                            background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)',
                            borderRadius: 6, fontSize: 11, color: 'var(--violet-light)', cursor: 'pointer'
                          }}
                        >
                          {ref.label} <ArrowUpRight size={10} />
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.role === 'assistant' && (
                    <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                      <button
                        onClick={() => copyText(msg.id, msg.content)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 4, padding: '3px 8px',
                          background: 'transparent', border: '1px solid var(--border)',
                          borderRadius: 5, color: 'var(--text-faint)', cursor: 'pointer', fontSize: 11
                        }}
                      >
                        <Copy size={10} /> {copiedId === msg.id ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--violet-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Bot size={14} style={{ color: 'var(--violet-light)' }} />
                </div>
                <div style={{ padding: '12px 16px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '2px 12px 12px 12px', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Retrieving authorized context and querying OpenAI</span>
                  <div style={{ display: 'flex', gap: 4, marginLeft: 6 }}>
                    {[0, 1, 2].map(i => (
                      <div key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--violet-light)', animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div style={{
                background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: '6px', padding: '10px 14px', marginBottom: 12, fontSize: 12,
                color: '#fca5a5', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'
              }}>
                <span>{error}</span>
                <button onClick={() => setError(null)} style={{ background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer', fontSize: 14, lineHeight: 1, marginLeft: 8 }}>×</button>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input Area */}
          <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              {messages.length > 0 && (
                <button
                  onClick={startNewConversation}
                  title="New Conversation"
                  style={{
                    padding: '10px 12px', background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)', borderRadius: '6px',
                    color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center'
                  }}
                >
                  <RefreshCw size={14} />
                </button>
              )}
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                placeholder={configured ? 'Ask about active cases, upcoming hearings, task deadlines, client records...' : 'Configure API key in Settings → AI Assistant to enable chat'}
                disabled={!configured || loading}
                style={{
                  flex: 1, padding: '10px 14px', background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-medium)', borderRadius: '6px',
                  color: 'var(--text)', fontSize: 13,
                  opacity: (!configured || loading) ? 0.6 : 1,
                }}
              />
              <button
                onClick={() => send()}
                disabled={!configured || loading || !input.trim()}
                style={{
                  padding: '10px 20px', background: 'var(--violet)', border: 'none', borderRadius: '6px',
                  color: 'white', cursor: (!configured || loading || !input.trim()) ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500,
                  opacity: (!configured || loading || !input.trim()) ? 0.5 : 1,
                }}
              >
                <Send size={14} /> Send
              </button>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-faint)', textAlign: 'center' }}>
              AI-generated information should be reviewed by a qualified legal professional before use.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
