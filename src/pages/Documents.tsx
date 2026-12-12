import React, { useState, useEffect, useRef } from 'react';
import { Search, FileText, Download, Eye, Folder, Plus, Archive, Trash2, Edit, Upload, ChevronDown, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import type { AppState, Page, Document, DocumentVersion } from '../types';

interface Props { 
  state: AppState; 
  onNavigate: (page: Page, id?: string) => void; 
  documentId?: string | null;
}

const CATEGORIES = [
  { id: 'all', label: 'All Documents' },
  { id: 'case-document', label: 'Case Documents' },
  { id: 'court-order', label: 'Court Orders' },
  { id: 'legal-notice', label: 'Legal Notices' },
  { id: 'application', label: 'Applications' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'contract', label: 'Contracts' },
  { id: 'client-document', label: 'Client Documents' },
  { id: 'template', label: 'Templates' },
] as const;

const typeIcon = (type: string) => {
  if (type === 'application/pdf') return 'PDF';
  if (type === 'application/msword' || type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') return 'DOC';
  if (type === 'application/vnd.ms-excel' || type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') return 'XLS';
  if (type.startsWith('image/')) return 'IMG';
  return 'FILE';
};

const formatSize = (bytes: number) => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
};

export default function Documents({ state, onNavigate, documentId }: Props) {
  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  const [docs, setDocs] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [selectedDoc, setSelectedDoc] = useState<any | null>(null);
  const [docVersions, setDocVersions] = useState<any[]>([]);
  const [ocrStatus, setOcrStatus] = useState<any | null>(null);
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);
  
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editMetadata, setEditMetadata] = useState<any>({});

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const res = await (window as any).api.documents.list({
        status: activeTab,
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        search: search || undefined,
        limit: pageSize,
        offset: (page - 1) * pageSize
      });
      if (res.success) {
        setDocs(res.data);
        setTotal(res.total);
        setTotalPages(res.totalPages || Math.ceil(res.total / pageSize));
        
        // If a documentId was passed in via props, open it automatically (once)
        if (documentId && !selectedDoc && res.data.some((d: any) => d.id === documentId)) {
          const doc = res.data.find((d: any) => d.id === documentId);
          handleSelectDoc(doc);
        }
      }
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => {
    const delay = setTimeout(fetchDocs, 300);
    return () => clearTimeout(delay);
  }, [search, activeTab, categoryFilter, page, state.quickAddOpen]);

  const handleSelectDoc = async (doc: any) => {
    setSelectedDoc(doc);
    setDocVersions([]);
    setOcrStatus(null);
    try {
      const vRes = await (window as any).api.documents.getVersions?.(doc.id);
      if (vRes?.success) setDocVersions(vRes.data);
      
      const oRes = await (window as any).api.ocr.getJobStatus?.(doc.id);
      if (oRes?.success && oRes.data) setOcrStatus(oRes.data);
    } catch (e) { console.error(e); }
  };

  const handleProcessOcr = async (id: string) => {
    setIsOcrProcessing(true);
    try {
      const res = await (window as any).api.ocr.processDocument?.(id);
      if (res?.success) {
        setOcrStatus({ status: 'queued', pagesIndexed: 0, totalPages: 0 });
      }
    } catch (e) { console.error(e); }
    setIsOcrProcessing(false);
  };

  const handleAction = async (docId: string, action: string) => {
    try {
      if (action === 'open') {
        await (window as any).api.documents.open(docId);
      } else if (action === 'download') {
        await (window as any).api.documents.export(docId);
      } else if (action === 'archive') {
        await (window as any).api.documents.archive(docId);
        setSelectedDoc(null);
        fetchDocs();
      } else if (action === 'restore') {
        await (window as any).api.documents.restore(docId);
        setSelectedDoc(null);
        fetchDocs();
      } else if (action === 'delete') {
        if (confirm('Permanently delete this document? This cannot be undone.')) {
          await (window as any).api.documents.delete(docId);
          setSelectedDoc(null);
          fetchDocs();
        }
      } else if (action === 'upload_version') {
        const res = await (window as any).api.documents.uploadVersion(docId);
        if (res?.success) {
          fetchDocs();
          handleSelectDoc(res.data);
        }
      }
    } catch (e) {
      console.error(e);
      alert('Action failed: ' + (e as Error).message);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100%', background: 'var(--bg-base)' }}>
      {/* Left panel - Doc List */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, borderRight: '1px solid var(--border)' }}>
        <div style={{ padding: '24px 32px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 600, color: 'var(--text)', margin: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
              <Folder size={24} color="var(--blue)" /> Documents
            </h1>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Enterprise File Storage & OCR</p>
          </div>
          <button onClick={() => {
            (window as any).api.documents.upload({}).then((res: any) => {
              if (res && res.success) fetchDocs();
            });
          }} style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '6px', fontSize: 14, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Upload size={16} /> Upload Document
          </button>
        </div>

        <div style={{ padding: '0 32px 16px', display: 'flex', gap: 12 }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: 10, color: 'var(--text-muted)' }} />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search contents, names, references..." style={{ width: '100%', padding: '9px 12px 9px 36px', background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '6px', color: 'var(--text)', fontSize: 13 }} />
          </div>
          
          <div style={{ display: 'flex', background: 'var(--bg-card)', borderRadius: '6px', padding: 4, border: '1px solid var(--border)' }}>
            <button onClick={() => { setActiveTab('active'); setPage(1); }} style={{ padding: '6px 16px', border: 'none', background: activeTab === 'active' ? 'var(--bg-elevated)' : 'transparent', color: activeTab === 'active' ? 'var(--text)' : 'var(--text-muted)', borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: 'pointer', boxShadow: activeTab === 'active' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}>Active</button>
            <button onClick={() => { setActiveTab('archived'); setPage(1); }} style={{ padding: '6px 16px', border: 'none', background: activeTab === 'archived' ? 'var(--bg-elevated)' : 'transparent', color: activeTab === 'archived' ? 'var(--text)' : 'var(--text-muted)', borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: 'pointer', boxShadow: activeTab === 'archived' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}>Archived</button>
          </div>

          <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setPage(1); }} style={{ padding: '8px 12px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text)', fontSize: 13 }}>
            {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '0 32px 32px' }}>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr className='table-tr' style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
                  {['Name', 'Category', 'Version', 'Size', 'Added'].map(h => <th key={h} style={{ padding: '12px 20px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase' }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {loading && docs.length === 0 ? (
                  <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading documents...</td></tr>
                ) : docs.length === 0 ? (
                  <tr><td colSpan={5} style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>No documents found matching filters.</td></tr>
                ) : docs.map(d => (
                  <tr key={d.id} onClick={() => handleSelectDoc(d)} style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', background: selectedDoc?.id === d.id ? 'var(--bg-elevated)' : 'transparent' }}>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 36, height: 36, borderRadius: '6px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 600, color: 'var(--text-muted)' }}>
                          {typeIcon(d.mimeType || '')}
                        </div>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{d.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{d.originalFilename}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{CATEGORIES.find(c => c.id === d.category)?.label || d.category}</td>
                    <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text)' }}>v{d.versionNumber || 1}</td>
                    <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{formatSize(d.fileSize || 0)}</td>
                    <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{new Date(d.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-elevated)' }}>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total} docs</div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} style={{ padding: '6px 12px', border: '1px solid var(--border)', borderRadius: 6, background: 'var(--bg-card)', color: 'var(--text)' }}><ChevronLeft size={14} /></button>
                  <div style={{ padding: '6px 12px', fontSize: 13, color: 'var(--text)' }}>Page {page} of {totalPages}</div>
                  <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} style={{ padding: '6px 12px', border: '1px solid var(--border)', borderRadius: 6, background: 'var(--bg-card)', color: 'var(--text)' }}><ChevronRight size={14} /></button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right panel - Doc Details */}
      {selectedDoc && (
        <div style={{ width: 400, background: 'var(--bg-card)', display: 'flex', flexDirection: 'column', borderLeft: '1px solid var(--border-medium)', flexShrink: 0, zIndex: 10 }}>
          <div style={{ padding: '24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 48, height: 48, borderRadius: '6px', background: 'var(--blue-subtle)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700 }}>
                {typeIcon(selectedDoc.mimeType || '')}
              </div>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', margin: 0, wordBreak: 'break-all' }}>{selectedDoc.name}</h2>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Version {selectedDoc.versionNumber || 1}</div>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, overflow: 'auto' }}>
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 24 }}>
                <button onClick={() => handleAction(selectedDoc.id, 'open')} style={{ padding: '10px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text)', fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <Eye size={16} /> Open
                </button>
                <button onClick={() => handleAction(selectedDoc.id, 'download')} style={{ padding: '10px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text)', fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <Download size={16} /> Export
                </button>
                <button onClick={() => handleAction(selectedDoc.id, 'upload_version')} style={{ padding: '10px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text)', fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, gridColumn: '1 / -1' }}>
                  <Upload size={16} /> Upload New Version
                </button>
              </div>

              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>METADATA</div>
                  <button onClick={() => { setEditMetadata(selectedDoc); setEditModalOpen(true); }} style={{ background: 'transparent', border: 'none', color: 'var(--blue)', fontSize: 12, cursor: 'pointer' }}><Edit size={12} /></button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '6px', padding: 16 }}>
                  {[
                    { label: 'Category', value: CATEGORIES.find(c => c.id === selectedDoc.category)?.label || selectedDoc.category },
                    { label: 'Size', value: formatSize(selectedDoc.fileSize || 0) },
                    { label: 'Created', value: new Date(selectedDoc.createdAt).toLocaleString() },
                    { label: 'Updated', value: new Date(selectedDoc.updatedAt).toLocaleString() },
                    { label: 'Status', value: selectedDoc.status, style: { textTransform: 'capitalize' } },
                    { label: 'SHA-256', value: selectedDoc.checksum ? selectedDoc.checksum.substring(0, 12) + '...' : 'Unknown', title: selectedDoc.checksum }
                  ].map((f, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{f.label}</span>
                      <span title={f.title} style={{ fontSize: 12, color: 'var(--text)', textAlign: 'right', fontWeight: 500, ...(f.style || {}) }}>{f.value}</span>
                    </div>
                  ))}
                  {selectedDoc.caseId && (
                    <div style={{ borderTop: '1px solid var(--border)', margin: '4px -16px', paddingTop: 12, paddingLeft: 16, paddingRight: 16 }}>
                      <div style={{ fontSize: 12, color: 'var(--blue)', cursor: 'pointer', fontWeight: 500 }} onClick={() => onNavigate('cases', selectedDoc.caseId)}>View Linked Case</div>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, fontWeight: 600 }}>VERSION HISTORY</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {docVersions.map(v => (
                    <div key={v.id} style={{ padding: 12, background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Version {v.versionNumber}</span>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(v.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Size: {formatSize(v.fileSize)} • Hash: {v.checksum?.substring(0, 8)}</div>
                    </div>
                  ))}
                  {docVersions.length === 0 && <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>No older versions.</div>}
                </div>
              </div>

              {/* OCR Intelligence */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--violet-light)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Search size={14} /> OCR INTELLIGENCE
                </div>
                
                {ocrStatus ? (
                  <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: 16 }}>
                    <div style={{ fontSize: 13, color: 'var(--text)', marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 500 }}>Status:</span>
                      <span style={{ textTransform: 'capitalize', fontWeight: 600, color: ocrStatus.status === 'completed' ? 'var(--green)' : ocrStatus.status === 'failed' ? 'var(--red)' : 'var(--amber)' }}>{ocrStatus.status}</span>
                    </div>
                    {ocrStatus.status === 'completed' && (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Check size={14} color="var(--green)" /> Search index ready
                      </div>
                    )}
                    {ocrStatus.error && <div style={{ fontSize: 12, color: 'var(--red)', marginTop: 8 }}>{ocrStatus.error}</div>}
                    {ocrStatus.status !== 'processing' && ocrStatus.status !== 'queued' && (
                      <button onClick={() => handleProcessOcr(selectedDoc.id)} disabled={isOcrProcessing} style={{ marginTop: 12, width: '100%', padding: '8px', background: 'var(--violet-subtle)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 6, color: 'var(--violet-light)', cursor: isOcrProcessing ? 'not-allowed' : 'pointer', fontSize: 12, fontWeight: 500 }}>
                        {isOcrProcessing ? 'Processing...' : 'Re-process OCR'}
                      </button>
                    )}
                  </div>
                ) : (
                  <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '6px', padding: 16 }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.4 }}>Document text is not searchable. Process with OCR to extract intelligence.</div>
                    <button onClick={() => handleProcessOcr(selectedDoc.id)} disabled={isOcrProcessing} style={{ width: '100%', padding: '8px', background: 'var(--violet-subtle)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 6, color: 'var(--violet-light)', cursor: isOcrProcessing ? 'not-allowed' : 'pointer', fontSize: 12, fontWeight: 500 }}>
                      {isOcrProcessing ? 'Processing...' : 'Run Intelligence OCR'}
                    </button>
                  </div>
                )}
              </div>

              {/* Danger Zone */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 24 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, fontWeight: 600 }}>DANGER ZONE</div>
                {selectedDoc.status === 'active' ? (
                  <button onClick={() => handleAction(selectedDoc.id, 'archive')} style={{ width: '100%', padding: '10px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--amber)', fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
                    <Archive size={16} /> Archive Document
                  </button>
                ) : (
                  <button onClick={() => handleAction(selectedDoc.id, 'restore')} style={{ width: '100%', padding: '10px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text)', fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
                    <Archive size={16} /> Restore Document
                  </button>
                )}
                <button onClick={() => handleAction(selectedDoc.id, 'delete')} style={{ width: '100%', padding: '10px', background: 'var(--red-subtle)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '6px', color: 'var(--red)', fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <Trash2 size={16} /> Permanently Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'var(--bg-card)', padding: 24, borderRadius: '6px', width: 400, border: '1px solid var(--border)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: 18 }}>Edit Metadata</h3>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Document Name</label>
              <input value={editMetadata.name || ''} onChange={e => setEditMetadata({...editMetadata, name: e.target.value})} style={{ width: '100%', padding: 8 }} />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Category</label>
              <select value={editMetadata.category || ''} onChange={e => setEditMetadata({...editMetadata, category: e.target.value})} style={{ width: '100%', padding: 8 }}>
                {CATEGORIES.filter(c => c.id !== 'all').map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 20 }}>
              <button onClick={() => setEditModalOpen(false)} style={{ padding: '6px 16px' }}>Cancel</button>
              <button onClick={async () => {
                const res = await (window as any).api.documents.updateMetadata(editMetadata.id, editMetadata);
                if (res?.success) {
                  setEditModalOpen(false);
                  fetchDocs();
                  handleSelectDoc(res.data);
                }
              }} style={{ padding: '6px 16px', background: 'var(--primary)', color: 'white' }}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
