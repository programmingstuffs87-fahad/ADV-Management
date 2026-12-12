import React, { useState, useRef } from 'react';
import { Database, Download, Upload, AlertTriangle, CheckCircle, XCircle, RefreshCw, FileText } from 'lucide-react';
import type { AppState, Page } from '../types';

interface BackupRecoveryProps {
  state: AppState;
  onNavigate: (page: Page) => void;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function BackupRecovery({ state, onNavigate }: BackupRecoveryProps) {
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [backupSummary, setBackupSummary] = useState<{ version: string; date: string; docCount: number; path?: string } | null>(null);

  const [importEntity, setImportEntity] = useState<'clients' | 'cases' | 'tasks'>('clients');
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importPreview, setImportPreview] = useState<{ valid: any[], duplicates: any[], token?: string } | null>(null);

  const restoreInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCreateBackup = async () => {
    setIsBackingUp(true);
    try {
      const response = await fetch(`${API_URL}/api/backup/create`, { method: 'POST' });
      if (!response.ok) throw new Error('Failed to create backup');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup-${new Date().toISOString().split('T')[0]}.amsbackup`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showToast('Backup created successfully', 'success');
    } catch (error: any) {
      showToast(`Error: ${error.message}`, 'error');
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleRestoreFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setRestoreFile(file);
      setBackupSummary(null);
      const formData = new FormData();
      formData.append('file', file);
      
      try {
        const response = await fetch(`${API_URL}/api/backup/validate`, { method: 'POST', body: formData });
        const result = await response.json();
        if (result.success && result.data) {
          setBackupSummary(result.data);
        } else {
          showToast(`Validation failed: ${result.error || 'Unknown error'}`, 'error');
          setRestoreFile(null);
        }
      } catch (error: any) {
        showToast(`Error: ${error.message}`, 'error');
        setRestoreFile(null);
      }
      if (restoreInputRef.current) restoreInputRef.current.value = '';
    }
  };

  const handleRestoreBackup = async () => {
    if (!restoreFile) return;
    setIsRestoring(true);
    try {
      const formData = new FormData();
      formData.append('file', restoreFile);
      const response = await fetch(`${API_URL}/api/backup/restore`, { method: 'POST', body: formData });
      const result = await response.json();
      if (result.success) {
        showToast('Restore successful.', 'success');
        setRestoreFile(null);
        setBackupSummary(null);
      } else {
        showToast(`Restore failed: ${result.error}`, 'error');
      }
    } catch (error: any) {
      showToast(`Error: ${error.message}`, 'error');
    } finally {
      setIsRestoring(false);
    }
  };

  const handleImportFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImportFile(file);
      setImportPreview(null);
      setIsImporting(true);
      
      const formData = new FormData();
      formData.append('file', file);
      formData.append('entity', importEntity);
      
      try {
        const response = await fetch(`${API_URL}/api/backup/import/preview`, { method: 'POST', body: formData });
        const result = await response.json();
        if (result.success && result.data) {
          setImportPreview({
            valid: result.data.valid || [],
            duplicates: result.data.duplicates || [],
            token: result.data.token
          });
        } else {
          showToast(`Preview failed: ${result.error || 'Unknown error'}`, 'error');
          setImportFile(null);
        }
      } catch (error: any) {
        showToast(`Error: ${error.message}`, 'error');
        setImportFile(null);
      } finally {
        setIsImporting(false);
      }
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  const handleCommitImport = async () => {
    if (!importPreview?.token) return;
    setIsImporting(true);
    try {
      const response = await fetch(`${API_URL}/api/backup/import/commit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: importEntity, token: importPreview.token })
      });
      const result = await response.json();
      if (result.success) {
        showToast(`${importEntity} imported successfully`, 'success');
        setImportFile(null);
        setImportPreview(null);
      } else {
        showToast(`Import failed: ${result.error}`, 'error');
      }
    } catch (error: any) {
      showToast(`Error: ${error.message}`, 'error');
    } finally {
      setIsImporting(false);
    }
  };

  const handleExport = (entity: string) => {
    window.location.href = `${API_URL}/api/backup/export/${entity}`;
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Database className="w-6 h-6" />
          Backup & Recovery
        </h1>
        <p className="text-gray-500">Manage your system backups and import/export data.</p>
      </div>

      {toastMessage && (
        <div className={`mb-6 p-4 rounded-lg flex items-center gap-2 ${toastMessage.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
          {toastMessage.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
          {toastMessage.message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        {/* Create Backup */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Download className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Create Backup</h2>
          </div>
          <p className="text-gray-600 mb-6">
            Create a full backup of your database.
          </p>
          <button
            onClick={handleCreateBackup}
            disabled={isBackingUp}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isBackingUp ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            {isBackingUp ? 'Creating Backup...' : 'Create Backup'}
          </button>
        </div>

        {/* Restore Backup */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
              <Upload className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Restore Backup</h2>
          </div>
          <p className="text-gray-600 mb-6">
            Restore your system from a previously created backup file.
          </p>
          
          <input 
            type="file" 
            ref={restoreInputRef} 
            onChange={handleRestoreFileSelect} 
            className="hidden" 
            accept=".amsbackup" 
          />

          {!backupSummary ? (
            <button
              onClick={() => restoreInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50"
            >
              Select Backup File...
            </button>
          ) : (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="text-sm font-medium text-gray-900 mb-2">Backup Summary</h3>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <dt className="text-gray-500">Version:</dt>
                  <dd className="text-gray-900">{backupSummary.version}</dd>
                  <dt className="text-gray-500">Date:</dt>
                  <dd className="text-gray-900">{new Date(backupSummary.date).toLocaleString()}</dd>
                  <dt className="text-gray-500">Documents:</dt>
                  <dd className="text-gray-900">{backupSummary.docCount}</dd>
                </dl>
              </div>

              <div className="bg-red-50 text-red-800 p-4 rounded-lg border border-red-200 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold mb-1">WARNING: This will overwrite all live data.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setRestoreFile(null);
                    setBackupSummary(null);
                  }}
                  className="flex-1 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRestoreBackup}
                  disabled={isRestoring}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {isRestoring ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                  Confirm Restore
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Import</h2>
        <div className="flex gap-4 mb-4">
          <select 
            value={importEntity} 
            onChange={(e) => setImportEntity(e.target.value as any)}
            className="border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="clients">Clients</option>
            <option value="cases">Cases</option>
            <option value="tasks">Tasks</option>
          </select>
          <input 
            type="file" 
            ref={importInputRef} 
            onChange={handleImportFileSelect} 
            className="hidden" 
            accept=".csv,.json" 
          />
          <button
            onClick={() => importInputRef.current?.click()}
            disabled={isImporting}
            className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            {isImporting ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
            Select File to Import
          </button>
        </div>

        {importPreview && (
          <div className="space-y-4">
            <div className="bg-blue-50 text-blue-800 p-4 rounded-lg flex gap-3">
              <FileText className="w-5 h-5 mt-0.5" />
              <div>
                <p className="font-semibold">Preview Data</p>
                <p>Valid records: {importPreview.valid.length}</p>
                <p>Duplicates/Errors: {importPreview.duplicates.length}</p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setImportFile(null);
                  setImportPreview(null);
                }}
                className="flex-1 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCommitImport}
                disabled={isImporting || importPreview.valid.length === 0}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {isImporting ? <RefreshCw className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                Commit Import
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Export</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['clients', 'cases', 'tasks'].map(entity => (
            <button
              key={entity}
              onClick={() => handleExport(entity)}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <span className="font-medium text-gray-900 capitalize">Export {entity}</span>
              <Download className="w-5 h-5 text-gray-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
