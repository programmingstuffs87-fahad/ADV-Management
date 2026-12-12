import { sqliteTable, text, integer, real, index, primaryKey } from 'drizzle-orm/sqlite-core';

export const roles = sqliteTable('roles', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const permissions = sqliteTable('permissions', {
  id: text('id').primaryKey(),
  key: text('key').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
});

export const rolePermissions = sqliteTable('role_permissions', {
  roleId: text('role_id').notNull().references(() => roles.id),
  permissionId: text('permission_id').notNull().references(() => permissions.id),
}, (table) => [
  primaryKey({ columns: [table.roleId, table.permissionId] })
]);

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  username: text('username').notNull().unique(), // Acts as email/username
  email: text('email'),
  phone: text('phone'),
  jobTitle: text('job_title'),
  department: text('department'),
  specialization: text('specialization'),
  barNumber: text('bar_number'),
  passwordHash: text('password_hash').notNull(),
  roleId: text('role_id').references(() => roles.id),
  status: text('status', { enum: ['active', 'inactive', 'away', 'suspended'] }).notNull().default('active'),
  lastActive: text('last_active'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('user_status_idx').on(table.status),
  index('user_role_idx').on(table.roleId)
]);

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  category: text('category').notNull(),
  value: text('value').notNull(),
  updatedAt: text('updated_at').notNull(),
  updatedBy: text('updated_by').references(() => users.id),
}, (table) => [
  index('settings_category_idx').on(table.category)
]);

export const clients = sqliteTable('clients', {
  id: text('id').primaryKey(),
  clientNumber: text('client_number'),
  name: text('name').notNull(),
  type: text('type', { enum: ['individual', 'corporate'] }).notNull(),
  status: text('status', { enum: ['active', 'inactive', 'archived'] }).notNull().default('active'),
  
  // Identity
  fatherOrHusbandName: text('father_husband_name'),
  gender: text('gender', { enum: ['male', 'female', 'other'] }),
  dateOfBirth: text('date_of_birth'),
  cnic: text('cnic'),
  passportNumber: text('passport_number'),
  occupation: text('occupation'),
  nationality: text('nationality'),
  
  // Contact
  phone: text('phone'),
  secondaryPhone: text('secondary_phone'),
  whatsapp: text('whatsapp'),
  email: text('email'),
  alternateContact: text('alternate_contact'),
  preferredCommunication: text('preferred_communication', { enum: ['phone', 'email', 'whatsapp', 'sms'] }),
  
  // Address
  address: text('address'), // current address
  permanentAddress: text('permanent_address'),
  city: text('city'),
  district: text('district'),
  province: text('province'),
  country: text('country'),
  
  // Practice
  source: text('source'), // referral source
  assignedLawyerId: text('assigned_lawyer_id').references(() => users.id),
  notes: text('notes'),
  internalRemarks: text('internal_remarks'),
  
  // Photo
  photoPath: text('photo_path'),
  
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('client_name_idx').on(table.name),
  index('client_number_idx').on(table.clientNumber),
  index('client_status_idx').on(table.status),
  index('client_assigned_lawyer_idx').on(table.assignedLawyerId)
]);

export const clientNotes = sqliteTable('client_notes', {
  id: text('id').primaryKey(),
  clientId: text('client_id').references(() => clients.id).notNull(),
  authorId: text('author_id').references(() => users.id).notNull(),
  content: text('content').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('client_notes_client_idx').on(table.clientId)
]);

export const documentOcrJobs = sqliteTable('document_ocr_jobs', {
  id: text('id').primaryKey(),
  documentId: text('document_id').notNull().references(() => documents.id),
  versionId: text('version_id').notNull().references(() => documentVersions.id),
  status: text('status', { enum: ['queued', 'processing', 'completed', 'partial', 'failed', 'cancelled'] }).notNull().default('queued'),
  totalPages: integer('total_pages').notNull().default(0),
  processedPages: integer('processed_pages').notNull().default(0),
  failedPages: integer('failed_pages').notNull().default(0),
  startedAt: text('started_at'),
  completedAt: text('completed_at'),
  error: text('error'),
}, (table) => [
  index('doc_ocr_doc_idx').on(table.documentId),
  index('doc_ocr_version_idx').on(table.versionId),
  index('doc_ocr_status_idx').on(table.status)
]);

export const documentPages = sqliteTable('document_pages', {
  id: text('id').primaryKey(),
  documentId: text('document_id').notNull().references(() => documents.id),
  versionId: text('version_id').notNull().references(() => documentVersions.id),
  pageNumber: integer('page_number').notNull(),
  textContent: text('text_content'),
  status: text('status', { enum: ['pending', 'good', 'review', 'failed'] }).notNull().default('pending'),
  confidence: integer('confidence'),
  createdAt: text('created_at').notNull(),
}, (table) => [
  index('doc_pages_doc_idx').on(table.documentId),
  index('doc_pages_version_idx').on(table.versionId)
]);

export const courts = sqliteTable('courts', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type'),
  jurisdiction: text('jurisdiction'),
  city: text('city'),
  province: text('province'),
  address: text('address'),
  contact: text('contact'),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('court_name_idx').on(table.name)
]);

export const judges = sqliteTable('judges', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  title: text('title'),
  courtId: text('court_id').references(() => courts.id),
  chamber: text('chamber'),
  jurisdiction: text('jurisdiction'),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('judge_court_id_idx').on(table.courtId)
]);

export const caseStatusHistory = sqliteTable('case_status_history', {
  id: text('id').primaryKey(),
  caseId: text('case_id').references(() => cases.id).notNull(),
  previousStatus: text('previous_status'),
  newStatus: text('new_status').notNull(),
  changedById: text('changed_by_id').references(() => users.id).notNull(),
  reason: text('reason'),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
}, (table) => [
  index('case_status_case_idx').on(table.caseId)
]);

export const cases = sqliteTable('cases', {
  id: text('id').primaryKey(),
  caseNumber: text('case_number').notNull(),
  title: text('title').notNull(),
  clientId: text('client_id').notNull().references(() => clients.id),
  caseType: text('case_type', { enum: ['criminal', 'civil', 'family', 'corporate', 'constitutional', 'property', 'tax'] }).notNull(),
  
  caseCategory: text('case_category'),
  caseSubCategory: text('case_sub_category'),
  priority: text('priority', { enum: ['high', 'medium', 'low'] }).notNull().default('medium'),
  
  court: text('court'), // legacy
  courtId: text('court_id').references(() => courts.id),
  courtType: text('court_type'),
  courtLocation: text('court_location'),
  courtRoom: text('court_room'),
  bench: text('bench'),
  jurisdiction: text('jurisdiction'),
  
  judge: text('judge'), // legacy
  judgeId: text('judge_id').references(() => judges.id),
  opposingParty: text('opposing_party'),
  opposingLawyer: text('opposing_lawyer'),
  
  // New Opposing info
  opposingCounselPhone: text('opposing_counsel_phone'),
  opposingCounselEmail: text('opposing_counsel_email'),
  
  filingDate: text('filing_date'),
  // New Dates
  registrationDate: text('registration_date'),
  disposalDate: text('disposal_date'),
  
  status: text('status', { enum: ['draft', 'active', 'pending', 'adjourned', 'reserved', 'decided', 'won', 'closed', 'archived'] }).notNull().default('active'),
  statusReason: text('status_reason'),
  
  description: text('description'),
  // New details
  summary: text('summary'),
  legalIssues: text('legal_issues'),
  reliefSought: text('relief_sought'),
  outcome: text('outcome'),
  outcomeDate: text('outcome_date'),
  
  // New assignment & admin
  leadAdvocateId: text('lead_advocate_id').references(() => users.id),
  responsibleStaffId: text('responsible_staff_id').references(() => users.id),
  sourceOfCase: text('source_of_case'),
  referredBy: text('referred_by'),
  tags: text('tags'),
  
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('case_number_idx').on(table.caseNumber),
  index('case_status_idx').on(table.status),
  index('case_client_id_idx').on(table.clientId),
  index('case_court_id_idx').on(table.courtId),
  index('case_judge_id_idx').on(table.judgeId),
  index('case_lead_advocate_idx').on(table.leadAdvocateId)
]);

export const caseNotes = sqliteTable('case_notes', {
  id: text('id').primaryKey(),
  caseId: text('case_id').references(() => cases.id).notNull(),
  authorId: text('author_id').references(() => users.id).notNull(),
  content: text('content').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('case_notes_case_idx').on(table.caseId)
]);

export const caseParties = sqliteTable('case_parties', {
  id: text('id').primaryKey(),
  caseId: text('case_id').references(() => cases.id).notNull(),
  clientId: text('client_id').references(() => clients.id),
  name: text('name').notNull(),
  role: text('role').notNull(),
  side: text('side'), // plaintiff, defendant, neutral
  isPrimary: integer('is_primary', { mode: 'boolean' }).notNull().default(false),
  phone: text('phone'),
  email: text('email'),
  address: text('address'),
  organization: text('organization'),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('case_parties_case_idx').on(table.caseId)
]);

export const hearings = sqliteTable('hearings', {
  id: text('id').primaryKey(),
  caseId: text('case_id').notNull().references(() => cases.id),
  hearingType: text('hearing_type'),
  hearingDate: text('hearing_date').notNull(),
  hearingTime: text('hearing_time'),
  endTime: text('end_time'),
  duration: integer('duration'),
  court: text('court'), // legacy
  courtId: text('court_id').references(() => courts.id),
  judge: text('judge'), // legacy
  judgeId: text('judge_id').references(() => judges.id),
  courtroom: text('courtroom'),
  bench: text('bench'),
  purpose: text('purpose'),
  status: text('status', { enum: ['scheduled', 'attended', 'completed', 'adjourned', 'cancelled', 'postponed', 'missed'] }).notNull().default('scheduled'),
  outcome: text('outcome'),
  orderSummary: text('order_summary'),
  adjournmentReason: text('adjournment_reason'),
  notes: text('notes'),
  nextHearingId: text('next_hearing_id'),
  responsibleAdvocateId: text('responsible_advocate_id').references(() => users.id),
  assignedStaffId: text('assigned_staff_id').references(() => users.id),
  reminderEnabled: integer('reminder_enabled', { mode: 'boolean' }).notNull().default(false),
  reminderTiming: text('reminder_timing'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('hearing_date_idx').on(table.hearingDate),
  index('hearing_case_id_idx').on(table.caseId),
  index('hearing_judge_id_idx').on(table.judgeId),
  index('hearing_court_id_idx').on(table.courtId)
]);

export const hearingHistory = sqliteTable('hearing_history', {
  id: text('id').primaryKey(),
  hearingId: text('hearing_id').notNull().references(() => hearings.id),
  previousDate: text('previous_date'),
  previousTime: text('previous_time'),
  newDate: text('new_date'),
  newTime: text('new_time'),
  reason: text('reason'),
  userId: text('user_id').notNull().references(() => users.id),
  createdAt: text('created_at').notNull(),
}, (table) => [
  index('hearing_history_hearing_idx').on(table.hearingId)
]);

export const documents = sqliteTable('documents', {
  id: text('id').primaryKey(),
  name: text('name').notNull().default('Untitled Document'),
  filename: text('filename').notNull(),
  originalFilename: text('original_filename').notNull(),
  relativePath: text('relative_path').notNull(),
  mimeType: text('mime_type'),
  fileSize: integer('file_size'),
  checksum: text('checksum'),
  description: text('description'),
  category: text('category'),
  status: text('status', { enum: ['active', 'archived', 'deleted'] }).notNull().default('active'),
  versionNumber: integer('version_number').notNull().default(1),
  documentType: text('document_type', { enum: ['case-document', 'court-order', 'legal-notice', 'application', 'evidence', 'contract', 'client-document', 'template'] }).notNull(),
  clientId: text('client_id').references(() => clients.id),
  caseId: text('case_id').references(() => cases.id),
  taskId: text('task_id').references(() => tasks.id),
  hearingId: text('hearing_id').references(() => hearings.id),
  uploadedById: text('uploaded_by_id').references(() => users.id),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('document_client_id_idx').on(table.clientId),
  index('document_case_id_idx').on(table.caseId),
  index('document_task_id_idx').on(table.taskId),
  index('document_hearing_id_idx').on(table.hearingId)
]);

export const documentVersions = sqliteTable('document_versions', {
  id: text('id').primaryKey(),
  documentId: text('document_id').notNull().references(() => documents.id),
  versionNumber: integer('version_number').notNull(),
  filename: text('filename').notNull(),
  originalFilename: text('original_filename').notNull(),
  relativePath: text('relative_path').notNull(),
  mimeType: text('mime_type'),
  fileSize: integer('file_size'),
  checksum: text('checksum'),
  uploadedById: text('uploaded_by_id').references(() => users.id),
  createdAt: text('created_at').notNull(),
}, (table) => [
  index('document_version_document_id_idx').on(table.documentId)
]);

export const tasks = sqliteTable('tasks', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  taskType: text('task_type'), // alternative to category
  category: text('category'), 
  
  assignedUserId: text('assigned_user_id').references(() => users.id),
  createdById: text('created_by_id').references(() => users.id),
  
  priority: text('priority', { enum: ['low', 'medium', 'high', 'urgent'] }).notNull().default('medium'),
  status: text('status', { enum: ['pending', 'todo', 'in_progress', 'in-progress', 'waiting', 'completed', 'cancelled'] }).notNull().default('pending'),
  
  startDate: text('start_date'),
  dueDate: text('due_date'),
  dueTime: text('due_time'),
  completedAt: text('completed_at'),
  
  completionNote: text('completion_note'),
  estimatedMinutes: integer('estimated_minutes'),
  actualMinutes: integer('actual_minutes'),
  
  clientId: text('client_id').references(() => clients.id),
  caseId: text('case_id').references(() => cases.id),
  hearingId: text('hearing_id').references(() => hearings.id),
  
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('task_due_date_idx').on(table.dueDate),
  index('task_status_idx').on(table.status),
  index('task_assigned_user_id_idx').on(table.assignedUserId),
  index('task_case_id_idx').on(table.caseId),
  index('task_client_id_idx').on(table.clientId)
]);

export const taskDeadlineHistory = sqliteTable('task_deadline_history', {
  id: text('id').primaryKey(),
  taskId: text('task_id').notNull().references(() => tasks.id),
  oldDueDate: text('old_due_date'),
  oldDueTime: text('old_due_time'),
  newDueDate: text('new_due_date'),
  newDueTime: text('new_due_time'),
  reason: text('reason'),
  userId: text('user_id').notNull().references(() => users.id),
  createdAt: text('created_at').notNull(),
}, (table) => [
  index('task_deadline_history_task_idx').on(table.taskId)
]);

export const activities = sqliteTable('activities', {
  id: text('id').primaryKey(),
  type: text('type').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  userId: text('user_id').references(() => users.id),
  clientId: text('client_id').references(() => clients.id),
  caseId: text('case_id').references(() => cases.id),
  activityDate: text('activity_date').notNull(),
  createdAt: text('created_at').notNull(),
}, (table) => [
  index('activity_date_idx').on(table.activityDate),
  index('activity_user_id_idx').on(table.userId),
  index('activity_client_id_idx').on(table.clientId),
  index('activity_case_id_idx').on(table.caseId)
]);

export const appointments = sqliteTable('appointments', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  clientId: text('client_id').references(() => clients.id),
  caseId: text('case_id').references(() => cases.id),
  date: text('date').notNull(),
  time: text('time').notNull(),
  location: text('location'),
  notes: text('notes'),
  status: text('status', { enum: ['scheduled', 'completed', 'cancelled'] }).notNull().default('scheduled'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('appointment_date_idx').on(table.date),
  index('appointment_client_id_idx').on(table.clientId),
  index('appointment_case_id_idx').on(table.caseId)
]);

export const invoices = sqliteTable('invoices', {
  id: text('id').primaryKey(),
  clientId: text('client_id').notNull().references(() => clients.id),
  caseId: text('case_id').references(() => cases.id),
  invoiceNumber: text('invoice_number').notNull().unique(),
  amount: real('amount').notNull().default(0), // deprecated, use subtotal/total
  description: text('description'), // deprecated
  issueDate: text('issue_date').notNull(),
  dueDate: text('due_date').notNull(),
  status: text('status', { enum: ['draft', 'issued', 'partially-paid', 'paid', 'overdue', 'void', 'cancelled'] }).notNull().default('draft'),
  subtotal: integer('subtotal').notNull().default(0),
  discount: integer('discount').notNull().default(0),
  tax: integer('tax').notNull().default(0),
  total: integer('total').notNull().default(0),
  amountPaid: integer('amount_paid').notNull().default(0),
  balanceDue: integer('balance_due').notNull().default(0),
  notes: text('notes'),
  createdById: text('created_by_id').references(() => users.id),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('invoice_status_idx').on(table.status),
  index('invoice_client_id_idx').on(table.clientId),
  index('invoice_case_id_idx').on(table.caseId)
]);

export const invoiceItems = sqliteTable('invoice_items', {
  id: text('id').primaryKey(),
  invoiceId: text('invoice_id').notNull().references(() => invoices.id),
  description: text('description').notNull(),
  quantity: integer('quantity').notNull().default(1),
  unitPrice: integer('unit_price').notNull().default(0),
  lineTotal: integer('line_total').notNull().default(0),
  category: text('category'),
  createdAt: text('created_at').notNull(),
}, (table) => [
  index('invoice_item_invoice_id_idx').on(table.invoiceId)
]);

export const payments = sqliteTable('payments', {
  id: text('id').primaryKey(),
  invoiceId: text('invoice_id').references(() => invoices.id),
  clientId: text('client_id').notNull().references(() => clients.id),
  caseId: text('case_id').references(() => cases.id),
  amount: integer('amount').notNull(), // stored in paisa
  paymentDate: text('payment_date').notNull(),
  method: text('method', { enum: ['cash', 'bank-transfer', 'card', 'cheque', 'other'] }).notNull(),
  status: text('status', { enum: ['completed', 'failed', 'refunded'] }).notNull().default('completed'),
  notes: text('notes'),
  description: text('description'), // restored
  referenceNumber: text('reference_number'),
  createdById: text('created_by_id').references(() => users.id),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('payment_date_idx').on(table.paymentDate),
  index('payment_client_idx').on(table.clientId),
  index('payment_case_idx').on(table.caseId),
  index('payment_invoice_idx').on(table.invoiceId)
]);

export const adjustments = sqliteTable('adjustments', {
  id: text('id').primaryKey(),
  clientId: text('client_id').notNull().references(() => clients.id),
  caseId: text('case_id').references(() => cases.id),
  invoiceId: text('invoice_id').references(() => invoices.id),
  paymentId: text('payment_id').references(() => payments.id),
  type: text('type', { enum: ['credit', 'discount', 'refund', 'write-off', 'void'] }).notNull(),
  amount: integer('amount').notNull().default(0),
  reason: text('reason').notNull(),
  createdById: text('created_by_id').references(() => users.id),
  createdAt: text('created_at').notNull(),
}, (table) => [
  index('adjustment_client_id_idx').on(table.clientId),
  index('adjustment_case_id_idx').on(table.caseId)
]);

export const expenses = sqliteTable('expenses', {
  id: text('id').primaryKey(),
  category: text('category', { enum: ['court-fee', 'travel', 'office', 'document', 'misc'] }).notNull(),
  amount: integer('amount').notNull(), // stored in paisa
  date: text('date').notNull(),
  description: text('description'),
  caseId: text('case_id').references(() => cases.id),
  clientId: text('client_id').references(() => clients.id),
  paymentMethod: text('payment_method'),
  referenceNumber: text('reference_number'),
  notes: text('notes'),
  createdById: text('created_by_id').references(() => users.id),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('expense_date_idx').on(table.date),
  index('expense_case_idx').on(table.caseId),
  index('expense_client_id_idx').on(table.clientId)
]);

export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  type: text('type', { enum: ['hearing', 'payment', 'document', 'deadline', 'task', 'case', 'system'] }).notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  linkPage: text('link_page'),
  linkId: text('link_id'),
  readStatus: integer('read_status', { mode: 'boolean' }).notNull().default(false),
  dismissed: integer('dismissed', { mode: 'boolean' }).notNull().default(false),
  severity: text('severity', { enum: ['low', 'medium', 'high'] }).notNull().default('medium'),
  deduplicationKey: text('deduplication_key').unique(),
  createdAt: text('created_at').notNull(),
}, (table) => [
  index('notification_user_id_idx').on(table.userId),
  index('notification_created_idx').on(table.createdAt),
  index('notification_dedup_idx').on(table.deduplicationKey),
  index('notification_read_status_idx').on(table.readStatus)
]);

export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  timestamp: text('timestamp').notNull(),
  metadata: text('metadata'),
}, (table) => [
  index('audit_timestamp_idx').on(table.timestamp),
  index('audit_user_idx').on(table.userId),
  index('audit_action_idx').on(table.action),
  index('audit_entity_type_idx').on(table.entityType)
]);

export const messageTemplates = sqliteTable('message_templates', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  body: text('body').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  language: text('language').notNull().default('en'),
  createdById: text('created_by_id').notNull().references(() => users.id),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const communications = sqliteTable('communications', {
  id: text('id').primaryKey(),
  clientId: text('client_id').notNull().references(() => clients.id),
  caseId: text('case_id').references(() => cases.id),
  hearingId: text('hearing_id').references(() => hearings.id),
  taskId: text('task_id').references(() => tasks.id),
  invoiceId: text('invoice_id').references(() => invoices.id),
  channel: text('channel', { enum: ['whatsapp', 'email', 'sms'] }).notNull().default('whatsapp'),
  type: text('type').notNull(),
  recipientPhone: text('recipient_phone').notNull(),
  templateId: text('template_id').references(() => messageTemplates.id),
  message: text('message').notNull(),
  initiatedById: text('initiated_by_id').notNull().references(() => users.id),
  status: text('status', { enum: ['prepared', 'opened', 'cancelled', 'failed'] }).notNull().default('prepared'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('comm_client_idx').on(table.clientId),
  index('comm_case_idx').on(table.caseId),
  index('comm_status_idx').on(table.status),
  index('comm_created_idx').on(table.createdAt)
]);

export const aiConversations = sqliteTable('ai_conversations', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  userId: text('user_id').notNull().references(() => users.id),
  clientId: text('client_id').references(() => clients.id),
  caseId: text('case_id').references(() => cases.id),
  contextType: text('context_type').notNull(), // 'global', 'case', 'client', 'document'
  provider: text('provider').notNull(),
  model: text('model').notNull(),
  status: text('status').notNull().default('active'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [
  index('ai_conv_user_id_idx').on(table.userId),
  index('ai_conv_client_id_idx').on(table.clientId),
  index('ai_conv_case_id_idx').on(table.caseId)
]);

export const aiMessages = sqliteTable('ai_messages', {
  id: text('id').primaryKey(),
  conversationId: text('conversation_id').notNull().references(() => aiConversations.id),
  role: text('role', { enum: ['user', 'assistant', 'system'] }).notNull(),
  content: text('content').notNull(),
  sourceReferences: text('source_references'), // JSON array of sources
  usageTokens: integer('usage_tokens'),
  createdAt: text('created_at').notNull(),
}, (table) => [
  index('ai_msg_conv_idx').on(table.conversationId),
  index('ai_msg_created_idx').on(table.createdAt)
]);
