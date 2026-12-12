export type Page =
  | 'dashboard' | 'clients' | 'client-profile' | 'cases' | 'case-detail'
  | 'hearings' | 'calendar' | 'documents' | 'tasks' | 'finance'
  | 'ai-assistant' | 'reports' | 'staff' | 'staff-detail' | 'roles' | 'settings' | 'audit-logs' | 'profile' | 'backup-recovery' | 'notifications' | 'communications';

export interface Court {
  id: string;
  name: string;
  type?: string;
  location?: string;
  jurisdiction?: string;
  contactNumber?: string;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

export interface Judge {
  id: string;
  name: string;
  courtId?: string;
  courtName?: string;
  designation?: string;
  contactNumber?: string;
  email?: string;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

export interface Client {
  id: string;
  clientNumber: string;
  name: string;
  type: 'individual' | 'corporate';
  status: 'active' | 'inactive' | 'archived';
  
  // Identity
  fatherOrHusbandName?: string;
  gender?: 'male' | 'female' | 'other';
  dateOfBirth?: string;
  cnic?: string;
  passportNumber?: string;
  occupation?: string;
  nationality?: string;
  
  // Contact
  phone?: string;
  secondaryPhone?: string;
  whatsapp?: string;
  email?: string;
  alternateContact?: string;
  preferredCommunication?: 'phone' | 'email' | 'whatsapp' | 'sms';
  
  // Address
  address?: string;
  permanentAddress?: string;
  city?: string;
  district?: string;
  province?: string;
  country?: string;
  
  // Practice
  source?: string;
  assignedLawyerId?: string;
  notes?: string;
  internalRemarks?: string;
  photoPath?: string;
  
  // Computed (from service layer)
  activeCases: number;
  totalCases: number;
  closedCases: number;
  upcomingHearings: number;
  pendingTasks: number;
  totalInvoiced: number;
  totalPaid: number;
  outstandingBalance: number;
  lastActivity: string;
  assignedLawyer: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface ClientNote {
  id: string;
  clientId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClientTimelineEntry {
  id: string;
  type: string;
  title: string;
  description?: string;
  date: string;
  caseId?: string;
  caseNumber?: string;
  userId?: string;
  userName?: string;
}

export interface Case {
  id: string;
  caseNumber: string;
  title: string;
  clientId: string;
  clientName: string;
  caseType: string;
  caseCategory?: string;
  caseSubCategory?: string;
  priority: 'high' | 'medium' | 'low';
  court: string;
  courtType?: string;
  courtLocation?: string;
  courtRoom?: string;
  bench?: string;
  jurisdiction?: string;
  judge?: string;
  opposingParty?: string;
  opposingLawyer?: string;
  opposingCounselPhone?: string;
  opposingCounselEmail?: string;
  filingDate?: string;
  registrationDate?: string;
  disposalDate?: string;
  status: 'active' | 'pending' | 'closed' | 'archived' | 'adjourned' | 'won' | 'lost';
  statusReason?: string;
  type?: string;
  assignedLawyer?: string;
  nextHearing?: string;
  description?: string;
  summary?: string;
  legalIssues?: string;
  reliefSought?: string;
  outcome?: string;
  outcomeDate?: string;
  leadAdvocateId?: string;
  responsibleStaffId?: string;
  sourceOfCase?: string;
  referredBy?: string;
  tags?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  computedStats: {
    nextHearing?: string;
    pendingTasks?: number;
    outstandingBalance?: number;
    totalInvoiced?: number;
    totalPaid?: number;
  };
}

export interface CaseNote {
  id: string;
  caseId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface CaseParty {
  id: string;
  caseId: string;
  role: string;
  name: string;
  contact?: string;
  organization?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CaseTimelineEntry {
  id: string;
  type: string;
  title: string;
  description?: string;
  date: string;
  userId?: string;
  userName?: string;
}

export interface TimelineEvent {
  id: string;
  date: string;
  event: string;
  description: string;
  type: 'filing' | 'hearing' | 'submission' | 'order' | 'adjournment' | 'milestone';
  person: string;
}

export interface Hearing {
  id: string;
  caseId: string;
  caseNumber: string;
  caseTitle: string;
  clientName: string;
  court: string;
  judge: string;
  courtroom: string;
  date: string;
  time: string;
  lawyer: string;
  status: 'scheduled' | 'attended' | 'adjourned' | 'cancelled' | 'completed';
  notes: string;
  hearingType?: string;
  endTime?: string;
  duration?: number;
  bench?: string;
  orderSummary?: string;
  outcome?: string; // used interchangeably with orderSummary in some places
  adjournmentReason?: string;
  responsibleAdvocateId?: string;
  assignedStaffId?: string;
  reminderEnabled?: boolean;
  reminderTiming?: number;
}

export interface HearingHistory {
  id: string;
  hearingId: string;
  action: string;
  previousDate?: string;
  newDate?: string;
  reason?: string;
  changedBy: string;
  changedAt: string;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  versionNumber: number;
  uploadedBy: string;
  uploadedAt: string;
  size: string;
  notes?: string;
}

export interface Document {
  id: string;
  name: string;
  caseId: string;
  caseNumber: string;
  clientId: string;
  clientName: string;
  category: 'case-document' | 'court-order' | 'legal-notice' | 'application' | 'evidence' | 'contract' | 'client-document' | 'template' | string;
  type: string;
  size: string;
  uploadedBy: string;
  uploadedAt: string;
  tags: string[];
  status: 'active' | 'archived' | 'deleted';
  versionNumber: number;
  taskId?: string;
  hearingId?: string;
  filePath?: string;
}

export interface OCRJobStatus {
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'idle';
  pagesIndexed?: number;
  totalPages?: number;
  error?: string;
}

export interface SearchResult {
  id: string;
  type: 'client' | 'case' | 'document' | 'hearing' | 'ocr_snippet';
  title: string;
  subtitle?: string;
  snippet?: string;
  pageNumber?: number;
  docId?: string;
  url?: string;
}

export interface TaskDeadlineHistory {
  id: string;
  taskId: string;
  previousDate?: string;
  previousTime?: string;
  newDate?: string;
  newTime?: string;
  reason?: string;
  changedBy: string;
  changedAt: string;
}

export interface Task {
  id: string;
  title: string;
  taskType?: string;
  caseId?: string;
  caseNumber?: string;
  clientId?: string;
  clientName?: string;
  hearingId?: string;
  assignee: string;
  createdById?: string;
  startDate?: string;
  dueDate: string;
  dueTime?: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  category: 'court' | 'client' | 'document' | 'filing' | 'follow-up' | 'internal';
  description: string;
  completedAt?: string;
  completionNote?: string;
  estimatedMinutes?: number;
  actualMinutes?: number;
}

export interface Payment {
  id: string;
  clientId: string;
  clientName: string;
  caseId: string;
  caseNumber: string;
  amount: number;
  date: string;
  method: 'cash' | 'bank-transfer' | 'cheque' | 'online' | string;
  status: 'paid' | 'pending' | 'overdue' | 'completed' | 'failed' | 'refunded' | string;
  description: string;
}

export interface InvoiceItem {
  id?: string;
  invoiceId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal?: number;
  category?: string;
}

export interface Invoice {
  id: string;
  clientId: string;
  clientName: string;
  caseId?: string;
  caseNumber?: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  status: 'draft' | 'issued' | 'partially-paid' | 'paid' | 'overdue' | 'void' | 'cancelled' | string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  amountPaid: number;
  balanceDue: number;
  notes?: string;
  items?: InvoiceItem[];
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: 'court-fee' | 'travel' | 'office' | 'document' | 'misc';
  date: string;
  caseId?: string;
  caseNumber?: string;
  paidBy: string;
  notes: string;
}

export export interface StaffMember {
  id: string;
  name: string;
  role: 'admin' | 'advocate' | 'associate' | 'clerk' | 'accountant';
  email: string;
  phone: string;
  activeCases: number;
  tasks: number;
  status: 'active' | 'away' | 'inactive';
  joinedAt: string;
  specialization?: string;
}

export interface Notification {
  id: string;
  type: 'hearing' | 'payment' | 'document' | 'deadline' | 'task' | 'case';
  title: string;
  message: string;
  time: string;
  read: boolean;
  linkPage?: Page;
  linkId?: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  category: string;
  body: string;

  isActive: boolean;
  createdAt?: string;
}

export interface CommunicationMessage {
  id: string;
  clientId: string;
  clientName?: string;
  caseId?: string;
  direction: 'outbound' | 'inbound';
  channel: 'whatsapp' | 'email' | 'sms';
  content: string;
  status: 'sent' | 'delivered' | 'read' | 'failed' | 'pending';
  sentAt?: string;
  deliveredAt?: string;
  readAt?: string;
  createdAt?: string;
}

export interface AppState {
  currentPage: Page;
  selectedClientId: string | null;
  selectedCaseId: string | null;
  selectedStaffId?: string | null;
  selectedDocId?: string | null;
  selectedDocPage?: number;
  sidebarCollapsed: boolean;
  searchOpen: boolean;
  quickAddOpen: boolean;
  toasts: Toast[];
  notifications: Notification[];
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface ReportsAPI {
  getReportData: (category: string, reportName: string, filters: any) => Promise<{ success: boolean; data?: any; error?: string }>;
  exportReport: (category: string, reportName: string, format: 'pdf' | 'csv' | 'print', filters: any) => Promise<{ success: boolean; data?: boolean; error?: string }>;
}

export interface AIAPI {
  isConfigured: () => Promise<boolean>;
  setApiKey: (key: string) => Promise<{ success: boolean; error?: string }>;
  chat: (conversationId: string | null, message: string, contextData?: any) => Promise<any>;
  getConversations: () => Promise<any[]>;
  getMessages: (conversationId: string) => Promise<any[]>;
  renameConversation: (id: string, title: string) => Promise<any>;
  deleteConversation: (id: string) => Promise<any>;
  testConnection: () => Promise<{ success: boolean; data?: { success: boolean; message: string; latencyMs?: number }; error?: string }>;
  getStatus: () => Promise<{ success: boolean; data?: { configured: boolean; provider: string; model: string } }>;
  saveSettings?: (key: string) => Promise<any>;
}
export interface PaginatedResponse<T> { data: T[]; total: number; page: number; pageSize: number; totalPages: number; }
