import { apiClient } from './client';

export function createHttpApiBridge(): any {
  return {
    system: {
      getHealth: () => apiClient.get('/api/health'),
    },
    ping: () => apiClient.get('/api/health'),
    auth: {
      checkSetup: () => apiClient.get('/api/auth/check-setup'),
      setupFirstAdmin: (data: any) => apiClient.post('/api/auth/setup-first-admin', data).then(res => {
        if (res.success && res.data?.token) {
          apiClient.setToken(res.data.token);
        }
        return res;
      }),
      login: (credentials: any) => apiClient.post('/api/auth/login', credentials).then(res => {
        if (res.success && res.data?.token) {
          apiClient.setToken(res.data.token);
        }
        return res;
      }),
      logout: () => apiClient.post('/api/auth/logout').then(res => {
        apiClient.setToken(null);
        return res;
      }),
      lock: () => apiClient.post('/api/auth/lock'),
      unlock: (data: any) => apiClient.post('/api/auth/unlock', data).then(res => {
        if (res.success && res.data?.token) {
          apiClient.setToken(res.data.token);
        }
        return res;
      }),
      changePassword: (data: any) => apiClient.post('/api/auth/change-password', data),
      updateProfile: (data: any) => apiClient.post('/api/auth/profile', data),
      getSession: () => apiClient.get('/api/auth/session').then(res => {
        if (!res.success || !res.data) {
          apiClient.setToken(null);
        }
        return res;
      }),
      listUsers: () => apiClient.get('/api/auth/users'),
    },
    clients: {
      list: (params?: any) => apiClient.get('/api/clients', params),
      get: (id: string) => apiClient.get(`/api/clients/${id}`),
      create: (data: any) => apiClient.post('/api/clients', data),
      update: (id: string, data: any) => apiClient.put(`/api/clients/${id}`, data),
      archive: (id: string) => apiClient.post(`/api/clients/${id}/archive`),
      restore: (id: string) => apiClient.post(`/api/clients/${id}/restore`),
      stats: () => apiClient.get('/api/clients/stats'),
      uploadPhoto: (id: string) => apiClient.post(`/api/clients/${id}/photo`),
      removePhoto: (id: string) => apiClient.delete(`/api/clients/${id}/photo`),
      getPhoto: (id: string) => apiClient.get(`/api/clients/${id}/photo`),
      checkDuplicates: (data: any) => apiClient.post('/api/clients/check-duplicates', data),
      getTimeline: (id: string) => apiClient.get(`/api/clients/${id}/timeline`),
      addNote: (id: string, content: string) => apiClient.post(`/api/clients/${id}/notes`, { content }),
      updateNote: (noteId: string, content: string) => apiClient.put(`/api/clients/notes/${noteId}`, { content }),
      deleteNote: (noteId: string) => apiClient.delete(`/api/clients/notes/${noteId}`),
      listNotes: (id: string) => apiClient.get(`/api/clients/${id}/notes`),
    },
    cases: {
      list: (params?: any) => apiClient.get('/api/cases', params),
      get: (id: string) => apiClient.get(`/api/cases/${id}`),
      create: (data: any) => apiClient.post('/api/cases', data),
      update: (id: string, data: any) => apiClient.put(`/api/cases/${id}`, data),
      changeStatus: (id: string, status: string, reason?: string) => apiClient.post(`/api/cases/${id}/status`, { status, reason }),
      archive: (id: string) => apiClient.post(`/api/cases/${id}/archive`),
      restore: (id: string) => apiClient.post(`/api/cases/${id}/restore`),
      stats: () => apiClient.get('/api/cases/stats'),
      checkDuplicates: (data: any) => apiClient.post('/api/cases/check-duplicates', data),
      getTimeline: (id: string) => apiClient.get(`/api/cases/${id}/timeline`),
      listNotes: (id: string) => apiClient.get(`/api/cases/${id}/notes`),
      addNote: (id: string, content: string) => apiClient.post(`/api/cases/${id}/notes`, { content }),
      updateNote: (noteId: string, content: string) => apiClient.put(`/api/cases/notes/${noteId}`, { content }),
      deleteNote: (noteId: string) => apiClient.delete(`/api/cases/notes/${noteId}`),
      listParties: (id: string) => apiClient.get(`/api/cases/${id}/parties`),
      getParties: (id: string) => apiClient.get(`/api/cases/${id}/parties`),
      getNotes: (id: string) => apiClient.get(`/api/cases/${id}/notes`),
      addParty: (id: string, data: any) => apiClient.post(`/api/cases/${id}/parties`, data),
      updateParty: (partyId: string, data: any) => apiClient.put(`/api/cases/parties/${partyId}`, data),
      deleteParty: (partyId: string) => apiClient.delete(`/api/cases/parties/${partyId}`),
    },
    caseParties: {
      listByCase: (caseId: string) => apiClient.get(`/api/cases/${caseId}/parties`),
    },
    hearings: {
      list: (params?: any) => apiClient.get('/api/hearings', params),
      get: (id: string) => apiClient.get(`/api/hearings/${id}`),
      create: (data: any) => apiClient.post('/api/hearings', data),
      update: (id: string, data: any) => apiClient.put(`/api/hearings/${id}`, data),
      delete: (id: string) => apiClient.delete(`/api/hearings/${id}`),
      complete: (id: string, data: any) => apiClient.post(`/api/hearings/${id}/complete`, data),
      adjourn: (id: string, data: any) => apiClient.post(`/api/hearings/${id}/adjourn`, data),
      reschedule: (id: string, data: any) => apiClient.post(`/api/hearings/${id}/reschedule`, data),
      checkConflicts: (data: any) => apiClient.post('/api/hearings/check-conflicts', data),
      stats: () => apiClient.get('/api/hearings/stats'),
    },
    tasks: {
      list: (params?: any) => apiClient.get('/api/tasks', params),
      get: (id: string) => apiClient.get(`/api/tasks/${id}`),
      create: (data: any) => apiClient.post('/api/tasks', data),
      update: (id: string, data: any) => apiClient.put(`/api/tasks/${id}`, data),
      delete: (id: string) => apiClient.delete(`/api/tasks/${id}`),
      complete: (id: string, data?: any) => apiClient.post(`/api/tasks/${id}/complete`, data),
      cancel: (id: string) => apiClient.post(`/api/tasks/${id}/cancel`),
      reopen: (id: string) => apiClient.post(`/api/tasks/${id}/reopen`),
      changeDeadline: (id: string, data: any) => apiClient.post(`/api/tasks/${id}/deadline`, data),
      stats: () => apiClient.get('/api/tasks/stats'),
    },
    documents: {
      list: (params?: any) => apiClient.get('/api/documents', params),
      get: (id: string) => apiClient.get(`/api/documents/${id}`),
      upload: (metadata?: any) => apiClient.post('/api/documents/upload', metadata),
      getVersions: (id: string) => apiClient.get('/api/documents/' + id + '/versions'),
      uploadVersion: (id: string, filePath?: string) => apiClient.post(`/api/documents/${id}/versions`, { filePath }),
      updateMetadata: (id: string, data: any) => apiClient.put(`/api/documents/${id}/metadata`, data),
      archive: (id: string) => apiClient.post(`/api/documents/${id}/archive`),
      restore: (id: string) => apiClient.post(`/api/documents/${id}/restore`),
      delete: (id: string) => apiClient.delete(`/api/documents/${id}`),
      open: (id: string) => {
        window.open(`http://localhost:3001/api/documents/${id}/file`, '_blank');
        return Promise.resolve({ success: true });
      },
      export: (id: string) => apiClient.post(`/api/documents/${id}/export`),
      restoreVersion: (documentId: string, versionId: string) => apiClient.post(`/api/documents/${documentId}/restore-version/${versionId}`),
      checkIntegrity: (id: string) => apiClient.get(`/api/documents/${id}/integrity`),
      checkAllIntegrity: () => apiClient.get('/api/documents/integrity/all'),
    },
    finance: {
      listInvoices: (params?: any) => apiClient.get('/api/finance/invoices', params),
      createInvoice: (data: any) => apiClient.post('/api/finance/invoices', data),
      getInvoice: (id: string) => apiClient.get(`/api/finance/invoices/${id}`),
      updateInvoice: (id: string, data: any) => apiClient.put(`/api/finance/invoices/${id}`, data),
      deleteInvoice: (id: string) => apiClient.delete(`/api/finance/invoices/${id}`),
      listPayments: (params?: any) => apiClient.get('/api/finance/payments', params),
      createPayment: (data: any) => apiClient.post('/api/finance/payments', data),
      listExpenses: (params?: any) => apiClient.get('/api/finance/expenses', params),
      createExpense: (data: any) => apiClient.post('/api/finance/expenses', data),
      getCaseFinancials: (caseId: string) => apiClient.get(`/api/finance/case/${caseId}`),
      getClientFinancials: (clientId: string) => apiClient.get(`/api/finance/client/${clientId}`),
      generateReceipt: (paymentId: string) => apiClient.post(`/api/finance/receipt/${paymentId}`),
      generateInvoicePDF: (invoiceId: string) => apiClient.post(`/api/finance/invoice-pdf/${invoiceId}`),
      getSummary: () => apiClient.get('/api/dashboard/summary'),
    },
    team: {
      listUsers: (filter?: any, search?: string) => apiClient.get('/api/team', { ...filter, search }),
      list: () => apiClient.get('/api/team'),
      getUser: (id: string) => apiClient.get(`/api/team/${id}`),
      get: (id: string) => apiClient.get(`/api/team/${id}`),
      createUser: (data: any) => apiClient.post('/api/team', data),
      create: (data: any) => apiClient.post('/api/team', data),
      updateUser: (id: string, data: any) => apiClient.put(`/api/team/${id}`, data),
      update: (id: string, data: any) => apiClient.put(`/api/team/${id}`, data),
      changePassword: (userId: string, newPassword: string) => apiClient.post(`/api/team/${userId}/change-password`, { newPassword }),
      updateStatus: (userId: string, status: string) => apiClient.post(`/api/team/${userId}/status`, { status }),
      deactivate: (id: string) => apiClient.post(`/api/team/${id}/status`, { status: 'inactive' }),
      getUserWorkload: (userId: string) => apiClient.get(`/api/team/${userId}/workload`),
      roles: () => apiClient.get('/api/roles'),
    },
    roles: {
      list: () => apiClient.get('/api/roles'),
      get: (id: string) => apiClient.get(`/api/roles/${id}`),
      create: (data: any, permissionIds: string[]) => apiClient.post('/api/roles', { ...data, permissionIds }),
      update: (id: string, data: any, permissionIds?: string[]) => apiClient.put(`/api/roles/${id}`, { ...data, permissionIds }),
      delete: (id: string) => apiClient.delete(`/api/roles/${id}`),
      listAvailablePermissions: () => apiClient.get('/api/roles/permissions'),
    },
    settings: {
      getSettings: () => apiClient.get('/api/settings'),
      updateSetting: (key: string, value: string, category: string) => apiClient.post('/api/settings', { key, value, category }),
      updateSettings: (settingsArray: Array<any>) => apiClient.post('/api/settings/batch', { settings: settingsArray }),
    },
    audit: {
      listLogs: (filters: any) => apiClient.get('/api/audit', filters),
      list: (filters: any) => apiClient.get('/api/audit', filters),
    },
    notifications: {
      list: () => apiClient.get('/api/notifications'),
      markRead: (id: string) => apiClient.post(`/api/notifications/${id}/read`),
      markAllRead: () => apiClient.post('/api/notifications/read-all'),
    },
    dashboard: {
      getSummary: () => apiClient.get('/api/dashboard/summary'),
      getMetrics: () => apiClient.get('/api/dashboard/metrics'),
    },
    search: {
      globalSearch: (query: string, limit?: number) => apiClient.get('/api/search', { q: query, limit }),
    },
    timeline: {
      getCaseTimeline: (caseId: string) => apiClient.get(`/api/timeline/case/${caseId}`),
      getClientTimeline: (clientId: string) => apiClient.get(`/api/timeline/client/${clientId}`),
    },
    reports: {
      getReportData: (category: string, reportName: string, filters: any) => apiClient.post('/api/reports/data', { category, reportName, filters }),
      exportReport: (category: string, reportName: string, format: string, filters: any) => apiClient.post('/api/reports/export', { category, reportName, format, filters }),
    },
    backup: {
      createBackup: () => apiClient.post('/api/backup/create'),
      validateBackup: (path: string) => apiClient.post('/api/backup/validate', { path }),
      restoreBackup: (path: string) => apiClient.post('/api/backup/restore', { path }),
      logicalImport: (entity: string, path: string) => apiClient.post('/api/backup/import', { entity, path }),
    },
    courts: {
      list: (params?: any) => apiClient.get('/api/courts', params),
      get: (id: string) => apiClient.get(`/api/courts/${id}`),
      create: (data: any) => apiClient.post('/api/courts', data),
      update: (id: string, data: any) => apiClient.put(`/api/courts/${id}`, data),
      delete: (id: string) => apiClient.delete(`/api/courts/${id}`),
    },
    judges: {
      list: (params?: any) => apiClient.get('/api/judges', params),
      get: (id: string) => apiClient.get(`/api/judges/${id}`),
      create: (data: any) => apiClient.post('/api/judges', data),
      update: (id: string, data: any) => apiClient.put(`/api/judges/${id}`, data),
      delete: (id: string) => apiClient.delete(`/api/judges/${id}`),
    },
    ocr: {
      processDocument: (docId: string) => apiClient.post('/api/ocr/process', { docId }),
      getJobStatus: (docId: string) => apiClient.get(`/api/ocr/status/${docId}`),
    },
    communications: {
      listTemplates: (params?: any) => apiClient.get('/api/communications/templates', params),
      getTemplate: (id: string) => apiClient.get(`/api/communications/templates/${id}`),
      createTemplate: (data: any) => apiClient.post('/api/communications/templates', data),
      updateTemplate: (id: string, data: any) => apiClient.put(`/api/communications/templates/${id}`, data),
      deleteTemplate: (id: string) => apiClient.delete(`/api/communications/templates/${id}`),
      renderTemplate: (templateId: string, context: any) => apiClient.post('/api/communications/render-template', { templateId, context }),
      openWhatsApp: (phoneOrData: any, messageText?: string) => {
        const payload = typeof phoneOrData === 'object'
          ? phoneOrData
          : { recipientPhone: phoneOrData, message: messageText || '' };
        return apiClient.post('/api/communications/whatsapp', payload).then(res => {
          if (res.success && res.data?.url) {
            window.open(res.data.url, '_blank');
          }
          return res;
        });
      },
      list: (params?: any) => apiClient.get('/api/communications', params),
      prepare: (clientId: string, templateId: string, caseId?: string) => apiClient.post('/api/communications/prepare', { clientId, templateId, caseId }).then(res => res.data?.rendered || res.data || ''),
      logWhatsApp: (clientId: string, caseId: string | undefined, finalMessage: string) => apiClient.post('/api/communications/log-whatsapp', { clientId, caseId, message: finalMessage }).then(res => {
        const response = res as any;
        return response.data?.url || response.url || '';
      }),
    },
    ai: {
      chat: (conversationId: string | null, message: string, contextData?: any) => apiClient.post('/api/ai/chat', { conversationId, message, contextData }),
      getConversations: () => apiClient.get('/api/ai/conversations'),
      getMessages: (conversationId: string) => apiClient.get(`/api/ai/conversations/${conversationId}/messages`),
      renameConversation: (id: string, title: string) => apiClient.put(`/api/ai/conversations/${id}`, { title }),
      deleteConversation: (id: string) => apiClient.delete(`/api/ai/conversations/${id}`),
      testConnection: () => apiClient.post('/api/ai/test-connection'),
      getStatus: () => apiClient.get('/api/ai/status'),
      saveSettings: (key: string) => apiClient.post('/api/ai/settings', { key }),
      isConfigured: () => apiClient.get('/api/ai/configured'),
      setApiKey: (key: string) => apiClient.post('/api/ai/settings', { key }),
    }
  };
}

export function initApiBridge(): void {
  if (typeof window !== 'undefined' && !window.api) {
    console.log('[AMS Development] Initializing Browser HTTP API Bridge to Backend (localhost:3001)');
    (window as any).api = createHttpApiBridge();
  }
}
