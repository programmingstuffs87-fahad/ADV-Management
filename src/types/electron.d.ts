export interface AuthAPI {
  checkSetup: () => Promise<{ success: boolean; data?: boolean; error?: string }>;
  setupFirstAdmin: (data: any) => Promise<{ success: boolean; data?: boolean; error?: string }>;
  login: (credentials: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  logout: () => Promise<{ success: boolean; data?: boolean; error?: string }>;
  lock: () => Promise<{ success: boolean; data?: boolean; error?: string }>;
  unlock: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  changePassword: (data: any) => Promise<{ success: boolean; data?: boolean; error?: string }>;
  updateProfile: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  getSession: () => Promise<{ success: boolean; data?: any; error?: string }>;
  listUsers: () => Promise<{ success: boolean; data?: any; error?: string }>;
}

export interface ClientsAPI {
  list: (params?: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  get: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  create: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  update: (id: string, data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  archive: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  stats: () => Promise<{ success: boolean; data?: any; error?: string }>;
}

export interface CasesAPI {
  list: (params?: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  get: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  create: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  update: (id: string, data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  archive: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  stats: () => Promise<{ success: boolean; data?: any; error?: string }>;
  getParties?: (id: string) => Promise<any>;
  getNotes?: (id: string) => Promise<any>;
  getTimeline?: (id: string) => Promise<any>;
  checkDuplicate?: (data: any) => Promise<any>;
}

export interface HearingsAPI {
  list: (params?: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  get: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  create: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  update: (id: string, data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  delete: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  checkConflicts?: (data: any) => Promise<any>;
}

export interface TasksAPI {
  list: (params?: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  get: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  create: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  update: (id: string, data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  delete: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  stats: () => Promise<{ success: boolean; data?: any; error?: string }>;
}

export interface DocumentsAPI {
  list: (params?: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  get: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  upload: (params?: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  update: (id: string, data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  delete: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  open: (id: string) => Promise<{ success: boolean; data?: boolean; error?: string }>;
  export: (id: string) => Promise<{ success: boolean; data?: boolean; error?: string }>;
  getVersions?: (id: string) => Promise<any>;
}

export interface FinanceAPI {
  listPayments: (params?: any) => Promise<{ success: boolean; data?: any; total?: number; error?: string }>;
  createPayment: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  listExpenses: (params?: any) => Promise<{ success: boolean; data?: any; total?: number; error?: string }>;
  createExpense: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  listInvoices: (params?: any) => Promise<{ success: boolean; data?: any; total?: number; error?: string }>;
  getInvoice: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  createInvoice: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  updateInvoice: (id: string, data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  deleteInvoice: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  getSummary: () => Promise<{ success: boolean; data?: any; error?: string }>;
}

export interface TeamAPI {
  list: () => Promise<{ success: boolean; data?: any; error?: string }>;
  get: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  create: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  update: (id: string, data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  deactivate: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  roles: () => Promise<{ success: boolean; data?: any; error?: string }>;
}

export interface NotificationsAPI {
  list: () => Promise<{ success: boolean; data?: any; error?: string }>;
  listUnread: () => Promise<{ success: boolean; data?: any; error?: string }>;
  unread: () => Promise<{ success: boolean; data?: number; error?: string }>;
  markRead: (id: string) => Promise<{ success: boolean; error?: string }>;
  markAllRead: () => Promise<{ success: boolean; error?: string }>;
}

export interface DashboardAPI {
  getSummary: () => Promise<{ success: boolean; data?: any; error?: string }>;
}

export interface SearchAPI {
  globalSearch: (query: string) => Promise<{ success: boolean; data?: any[]; error?: string }>;
  query?: (query: string) => Promise<{ success: boolean; data?: any[]; error?: string }>;
}

export interface TimelineAPI {
  getCaseTimeline: (caseId: string) => Promise<{ success: boolean; data?: any[]; error?: string }>;
  getClientTimeline: (clientId: string) => Promise<{ success: boolean; data?: any[]; error?: string }>;
}

export interface DashboardAPI {
  getSummary: () => Promise<{ success: boolean; data?: any; error?: string }>;
  getMetrics: () => Promise<{ success: boolean; data?: any; error?: string }>;
}

export interface RolesAPI {
  list: () => Promise<{ success: boolean; data?: any; error?: string }>;
  create: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  update: (id: string, data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  delete: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
}

export interface SettingsAPI {
  getSettings: () => Promise<{ success: boolean; data?: any; error?: string }>;
  updateSettings: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
}

export interface AuditAPI {
  list: (params?: any) => Promise<{ success: boolean; data?: any; total?: number; error?: string }>;
}

export interface ReportsAPI {
  getReportData: (category: string, reportName: string, filters: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  exportReport: (category: string, reportName: string, format: 'pdf' | 'csv' | 'excel' | 'print', filters: any) => Promise<{ success: boolean; data?: boolean; error?: string }>;
}

export interface CourtsAPI {
  list: (params?: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  get: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  create: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  update: (id: string, data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  delete: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
}

export interface JudgesAPI {
  list: (params?: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  get: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  create: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  update: (id: string, data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  delete: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
}

export interface CasePartiesAPI {
  listByCase: (caseId: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  create: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  update: (id: string, data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  delete: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
}

export interface BackupAPI {
  createBackup: () => Promise<{ success: boolean; data?: any; error?: string }>;
  validateBackup: (path: string) => Promise<{ success: boolean; data?: { version: string; date: string; docCount: number; path: string; }; error?: string }>;
  restoreBackup: (path?: string) => Promise<{ success: boolean; error?: string }>;
  logicalImport: (type: 'clients' | 'cases' | 'tasks', path?: string) => Promise<{ success: boolean; error?: string }>;
}

export interface OCRAPI {
  getJobStatus: (docId: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  processDocument: (docId: string) => Promise<{ success: boolean; data?: any; error?: string }>;
}

export interface CommunicationAPI {
  listTemplates: () => Promise<{ success: boolean; data?: any; error?: string }>;
  createTemplate: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  updateTemplate: (id: string, data: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  deleteTemplate: (id: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  list: (params?: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  renderTemplate: (templateId: string, contextData: any) => Promise<{ success: boolean; data?: { rendered: string; missingVars: string[] }; error?: string }>;
  openWhatsApp: (phone: string, text: string) => Promise<{ success: boolean; data?: boolean; error?: string }>;
  prepare: (clientId: string, templateId: string, caseId?: string) => Promise<string>;
  logWhatsApp: (clientId: string, caseId: string | undefined, finalMessage: string) => Promise<string>;
}

export interface ElectronAPI {
  system: {
    getHealth: () => Promise<{ bridge: boolean, electron: boolean, database: boolean, error?: string }>
  };
  ping: () => Promise<string>;
  auth: AuthAPI;
  clients: ClientsAPI;
  cases: CasesAPI;
  caseParties: CasePartiesAPI;
  hearings: HearingsAPI;
  tasks: TasksAPI;
  documents: DocumentsAPI;
  finance: FinanceAPI;
  team: TeamAPI;
  roles: RolesAPI;
  settings: SettingsAPI;
  audit: AuditAPI;
  notifications: NotificationsAPI;
  dashboard: DashboardAPI;
  search: SearchAPI;
  timeline: TimelineAPI;
  reports: ReportsAPI;
  backup: BackupAPI;
  courts: CourtsAPI;
  judges: JudgesAPI;
  ocr: OCRAPI;
  communications: CommunicationAPI;
  ai: any;
}

declare global {
  interface Window {
    api: ElectronAPI;
  }
}

declare module 'pdf-parse/lib/pdf-parse.js';
