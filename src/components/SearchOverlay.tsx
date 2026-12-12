import { useState, useEffect, useRef, useMemo } from 'react';
import { Search, X, Users, Briefcase, FileText, Clock, ChevronRight, Loader2, AlertCircle } from 'lucide-react';
import type { AppState, Page } from '../types';

interface Props {
  state: AppState;
  onClose: () => void;
  onNavigate: (page: Page, id?: string) => void;
}

export default function SearchOverlay({ state, onClose, onNavigate }: Props) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [clientResults, setClientResults] = useState<any[]>([]);
  const [caseResults, setCaseResults] = useState<any[]>([]);
  const [docResults, setDocResults] = useState<any[]>([]);
  const [hearingResults, setHearingResults] = useState<any[]>([]);
  const [ocrResults, setOcrResults] = useState<any[]>([]);

  const [selectedIndex, setSelectedIndex] = useState(-1);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(handler);
  }, [query]);

  useEffect(() => {
    let isCancelled = false;
    
    if (debouncedQuery.trim().length >= 1) {
      const q = debouncedQuery.trim();
      setIsLoading(true);
      setError(null);
      setSelectedIndex(-1);
      
      Promise.allSettled([
        window.api.clients.list({ search: q }).catch(() => ({ success: false, data: [] })),
        window.api.cases.list({ search: q }).catch(() => ({ success: false, data: [] })),
        window.api.documents.list({ search: q }).catch(() => ({ success: false, data: [] })),
        window.api.hearings.list({ search: q }).catch(() => ({ success: false, data: [] })),
        (window.api.search?.query || window.api.search?.globalSearch)?.(q).catch(() => ({ success: false, data: [] }))
      ]).then(([clientsRes, casesRes, docsRes, hearingsRes, ocrRes]) => {
        if (isCancelled) return;
        
        setIsLoading(false);
        
        let anySuccess = false;
        if (clientsRes.status === 'fulfilled' && clientsRes.value?.success) {
          setClientResults(clientsRes.value.data.slice(0, 4) || []);
          anySuccess = true;
        } else { setClientResults([]); }

        if (casesRes.status === 'fulfilled' && casesRes.value?.success) {
          setCaseResults(casesRes.value.data.slice(0, 4) || []);
          anySuccess = true;
        } else { setCaseResults([]); }

        if (docsRes.status === 'fulfilled' && docsRes.value?.success) {
          setDocResults(docsRes.value.data.slice(0, 3) || []);
          anySuccess = true;
        } else { setDocResults([]); }

        if (hearingsRes.status === 'fulfilled' && hearingsRes.value?.success) {
          setHearingResults(hearingsRes.value.data.slice(0, 2) || []);
          anySuccess = true;
        } else { setHearingResults([]); }

        if (ocrRes.status === 'fulfilled' && ocrRes.value?.success) {
          setOcrResults(ocrRes.value.data?.filter?.((r: any) => r.type === 'ocr_snippet').slice(0, 3) || []);
          anySuccess = true;
        } else { setOcrResults([]); }
        
        if (!anySuccess) {
          setError('Failed to fetch some search results.');
        }
      });
    } else {
      setClientResults([]);
      setCaseResults([]);
      setDocResults([]);
      setHearingResults([]);
      setOcrResults([]);
      setIsLoading(false);
      setError(null);
      setSelectedIndex(-1);
    }
    
    return () => { isCancelled = true; };
  }, [debouncedQuery]);

  const allItems = useMemo(() => {
    const items: Array<{ type: string; id: string; item: any }> = [];
    clientResults.forEach(c => items.push({ type: 'client', id: c.id, item: c }));
    caseResults.forEach(c => items.push({ type: 'case', id: c.id, item: c }));
    docResults.forEach(d => items.push({ type: 'document', id: d.id, item: d }));
    ocrResults.forEach(r => items.push({ type: 'ocr', id: r.id || r.docId, item: r }));
    hearingResults.forEach(h => items.push({ type: 'hearing', id: h.id, item: h }));
    return items;
  }, [clientResults, caseResults, docResults, ocrResults, hearingResults]);

  const navigateEntity = (type: string, id: string, extra?: any) => {
    switch (type) {
      case 'client': onNavigate('client-profile', id); break;
      case 'case': onNavigate('case-detail', id); break;
      case 'document': onNavigate('documents', id); break;
      case 'ocr': onNavigate('documents', `${extra.docId}?page=${extra.pageNumber}`); break;
      case 'hearing': onNavigate('hearings', id); break;
      case 'task': onNavigate('tasks', id); break;
      case 'finance': onNavigate('finance', id); break;
      default: onNavigate('dashboard');
    }
    onClose();
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, allItems.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < allItems.length) {
          const selected = allItems[selectedIndex];
          navigateEntity(selected.type, selected.id, selected.item);
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, allItems, selectedIndex]);

  useEffect(() => {
    if (selectedIndex >= 0 && resultsRef.current) {
      const selectedEl = resultsRef.current.querySelector(`[data-index="${selectedIndex}"]`) as HTMLElement;
      if (selectedEl) {
        selectedEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  const q = debouncedQuery.toLowerCase().trim();
  const hasResults = allItems.length > 0;

  const statusColor: Record<string, string> = {
    active: 'var(--green)', pending: 'var(--amber)', won: 'var(--blue)',
    closed: 'var(--text-muted)', adjourned: 'var(--violet)'
  };

  let currentIndex = 0;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 500,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
      paddingTop: '10vh'
    }} onClick={onClose}>
      <div style={{
        width: '100%', maxWidth: 640, background: 'var(--bg-card)',
        border: '1px solid var(--border-medium)', borderRadius: '6px',
        boxShadow: '0 32px 80px rgba(0,0,0,0.6)', overflow: 'hidden',
        display: 'flex', flexDirection: 'column', maxHeight: '80vh'
      }} onClick={e => e.stopPropagation()}>
        {/* Search input */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
          <Search size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search clients, cases, documents, hearings..."
            style={{
              flex: 1, background: 'transparent', border: 'none', fontSize: 15,
              color: 'var(--text)', outline: 'none'
            }}
          />
          {isLoading && <Loader2 size={16} className="animate-spin text-blue-500" style={{ animation: 'spin 1s linear infinite' }} />}
          {query && <button onClick={() => { setQuery(''); inputRef.current?.focus(); }} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2, display: 'flex' }}><X size={14} /></button>}
          <kbd style={{ fontSize: 11, color: 'var(--text-faint)', background: 'var(--bg-elevated)', padding: '3px 6px', borderRadius: 4, border: '1px solid var(--border)' }}>Esc</kbd>
        </div>

        {/* Results */}
        <div ref={resultsRef} style={{ overflowY: 'auto', padding: q ? '8px 0' : '0', flex: 1 }}>
          {!q && (
            <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Search size={32} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
              <div style={{ fontSize: 14 }}>Search across your entire practice</div>
              <div style={{ fontSize: 12, marginTop: 6, color: 'var(--text-faint)' }}>Clients · Cases · Documents · Hearings</div>
            </div>
          )}

          {error && (
            <div style={{ padding: '20px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--red)' }}>
              <AlertCircle size={16} />
              <div style={{ fontSize: 14 }}>{error}</div>
            </div>
          )}

          {q && !hasResults && !isLoading && !error && (
            <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 14 }}>No results found for "{debouncedQuery}"</div>
            </div>
          )}

          {clientResults.length > 0 && (
            <Section label="CLIENTS" icon={<Users size={11} />}>
              {clientResults.map(c => {
                const idx = currentIndex++;
                return (
                  <ResultRow key={c.id} index={idx} selected={idx === selectedIndex} onClick={() => navigateEntity('client', c.id)} onMouseEnter={() => setSelectedIndex(idx)}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--blue-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, color: 'var(--blue-light)', flexShrink: 0 }}>
                      {c.name.split(' ').map((w: string) => w[0]).join('').slice(0, 2)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.phone} · CNIC {c.cnic}</div>
                    </div>
                    <span style={{ fontSize: 11, color: c.status === 'active' ? 'var(--green)' : 'var(--text-muted)' }}>{c.activeCases} cases</span>
                    <ChevronRight size={14} style={{ color: 'var(--text-faint)' }} />
                  </ResultRow>
                );
              })}
            </Section>
          )}

          {caseResults.length > 0 && (
            <Section label="CASES" icon={<Briefcase size={11} />}>
              {caseResults.map(c => {
                const idx = currentIndex++;
                return (
                  <ResultRow key={c.id} index={idx} selected={idx === selectedIndex} onClick={() => navigateEntity('case', c.id)} onMouseEnter={() => setSelectedIndex(idx)}>
                    <div style={{ width: 32, height: 32, borderRadius: 6, background: 'var(--violet-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Briefcase size={14} style={{ color: 'var(--violet-light)' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{c.caseNumber}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.title}</div>
                    </div>
                    <span style={{ fontSize: 11, color: statusColor[c.status] }}>{c.status}</span>
                    <ChevronRight size={14} style={{ color: 'var(--text-faint)' }} />
                  </ResultRow>
                );
              })}
            </Section>
          )}

          {docResults.length > 0 && (
            <Section label="DOCUMENTS" icon={<FileText size={11} />}>
              {docResults.map(d => {
                const idx = currentIndex++;
                return (
                  <ResultRow key={d.id} index={idx} selected={idx === selectedIndex} onClick={() => navigateEntity('document', d.id)} onMouseEnter={() => setSelectedIndex(idx)}>
                    <div style={{ width: 32, height: 32, borderRadius: 6, background: 'var(--blue-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <FileText size={14} style={{ color: 'var(--blue-light)' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{d.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{d.caseNumber} · {d.clientName}</div>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>{d.type}</span>
                    <ChevronRight size={14} style={{ color: 'var(--text-faint)' }} />
                  </ResultRow>
                );
              })}
            </Section>
          )}

          {ocrResults.length > 0 && (
            <Section label="DOCUMENT TEXT (OCR)" icon={<Search size={11} />}>
              {ocrResults.map((r, i) => {
                const idx = currentIndex++;
                return (
                  <ResultRow key={r.id || i} index={idx} selected={idx === selectedIndex} onClick={() => navigateEntity('ocr', r.docId, r)} onMouseEnter={() => setSelectedIndex(idx)}>
                    <div style={{ width: 32, height: 32, borderRadius: 6, background: 'var(--violet-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <FileText size={14} style={{ color: 'var(--violet-light)' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{r.title}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Page {r.pageNumber}</div>
                      <div style={{ fontSize: 12, color: 'var(--text)', fontStyle: 'italic', background: 'var(--bg-elevated)', padding: '4px 8px', borderRadius: 4, marginTop: 4 }}>
                        "...{r.snippet}..."
                      </div>
                    </div>
                    <ChevronRight size={14} style={{ color: 'var(--text-faint)' }} />
                  </ResultRow>
                );
              })}
            </Section>
          )}

          {hearingResults.length > 0 && (
            <Section label="HEARINGS" icon={<Clock size={11} />}>
              {hearingResults.map(h => {
                const idx = currentIndex++;
                return (
                  <ResultRow key={h.id} index={idx} selected={idx === selectedIndex} onClick={() => navigateEntity('hearing', h.id)} onMouseEnter={() => setSelectedIndex(idx)}>
                    <div style={{ width: 32, height: 32, borderRadius: 6, background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Clock size={14} style={{ color: 'var(--green)' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{h.caseNumber} — {h.date}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{h.court} · {h.time}</div>
                    </div>
                    <ChevronRight size={14} style={{ color: 'var(--text-faint)' }} />
                  </ResultRow>
                );
              })}
            </Section>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border)', display: 'flex', gap: 16, fontSize: 11, color: 'var(--text-faint)' }}>
          <span>↑↓ navigate</span>
          <span>↵ select</span>
          <span>Esc close</span>
        </div>
      </div>
    </div>
  );
}

function Section({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ padding: '8px 16px 4px', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-faint)', fontSize: 11, fontWeight: 600, letterSpacing: 0.8 }}>
        {icon}{label}
      </div>
      {children}
    </div>
  );
}

function ResultRow({ children, onClick, index, selected, onMouseEnter }: { children: React.ReactNode; onClick: () => void; index: number; selected: boolean; onMouseEnter: () => void }) {
  return (
    <button
      data-index={index}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 10,
        padding: '10px 16px', background: selected ? 'var(--bg-elevated)' : 'transparent', border: 'none', cursor: 'pointer',
        textAlign: 'left'
      }}
    >
      {children}
    </button>
  );
}
