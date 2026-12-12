"use strict";

// electron/preload/index.ts
var { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("api", {
  system: {
    getHealth: () => ipcRenderer.invoke("system:getHealth")
  },
  ping: () => ipcRenderer.invoke("app:ping"),
  auth: {
    checkSetup: () => ipcRenderer.invoke("auth:checkSetup"),
    setupFirstAdmin: (data) => ipcRenderer.invoke("auth:setupFirstAdmin", data),
    login: (credentials) => ipcRenderer.invoke("auth:login", credentials),
    logout: () => ipcRenderer.invoke("auth:logout"),
    lock: () => ipcRenderer.invoke("auth:lock"),
    unlock: (data) => ipcRenderer.invoke("auth:unlock", data),
    changePassword: (data) => ipcRenderer.invoke("auth:changePassword", data),
    updateProfile: (data) => ipcRenderer.invoke("auth:updateProfile", data),
    getSession: () => ipcRenderer.invoke("auth:getSession"),
    listUsers: () => ipcRenderer.invoke("auth:listUsers")
  },
  clients: {
    list: (params) => ipcRenderer.invoke("clients:list", params),
    get: (id) => ipcRenderer.invoke("clients:get", id),
    create: (data) => ipcRenderer.invoke("clients:create", data),
    update: (id, data) => ipcRenderer.invoke("clients:update", { id, data }),
    archive: (id) => ipcRenderer.invoke("clients:archive", id),
    restore: (id) => ipcRenderer.invoke("clients:restore", id),
    stats: () => ipcRenderer.invoke("clients:stats"),
    uploadPhoto: (id) => ipcRenderer.invoke("clients:uploadPhoto", id),
    removePhoto: (id) => ipcRenderer.invoke("clients:removePhoto", id),
    getPhoto: (id) => ipcRenderer.invoke("clients:getPhoto", id),
    checkDuplicates: (data) => ipcRenderer.invoke("clients:checkDuplicates", data),
    getTimeline: (id) => ipcRenderer.invoke("clients:getTimeline", id),
    addNote: (id, content) => ipcRenderer.invoke("clients:addNote", { id, content }),
    updateNote: (noteId, content) => ipcRenderer.invoke("clients:updateNote", { noteId, content }),
    deleteNote: (noteId) => ipcRenderer.invoke("clients:deleteNote", noteId),
    listNotes: (id) => ipcRenderer.invoke("clients:listNotes", id)
  },
  cases: {
    list: (params) => ipcRenderer.invoke("cases:list", params),
    get: (id) => ipcRenderer.invoke("cases:get", id),
    create: (data) => ipcRenderer.invoke("cases:create", data),
    update: (id, data) => ipcRenderer.invoke("cases:update", { id, data }),
    changeStatus: (id, status, reason) => ipcRenderer.invoke("cases:changeStatus", { id, status, reason }),
    archive: (id) => ipcRenderer.invoke("cases:archive", id),
    restore: (id) => ipcRenderer.invoke("cases:restore", id),
    stats: () => ipcRenderer.invoke("cases:stats"),
    checkDuplicates: (data) => ipcRenderer.invoke("cases:checkDuplicates", data),
    getTimeline: (id) => ipcRenderer.invoke("cases:getTimeline", id),
    listNotes: (id) => ipcRenderer.invoke("cases:listNotes", id),
    addNote: (id, content) => ipcRenderer.invoke("cases:addNote", { id, content }),
    updateNote: (noteId, content) => ipcRenderer.invoke("cases:updateNote", { noteId, content }),
    deleteNote: (noteId) => ipcRenderer.invoke("cases:deleteNote", noteId),
    listParties: (id) => ipcRenderer.invoke("cases:listParties", id),
    addParty: (id, data) => ipcRenderer.invoke("cases:addParty", { id, data }),
    updateParty: (partyId, data) => ipcRenderer.invoke("cases:updateParty", { partyId, data }),
    deleteParty: (partyId) => ipcRenderer.invoke("cases:deleteParty", partyId)
  },
  hearings: {
    list: (params) => ipcRenderer.invoke("hearings:list", params),
    get: (id) => ipcRenderer.invoke("hearings:get", id),
    create: (data) => ipcRenderer.invoke("hearings:create", data),
    update: (id, data) => ipcRenderer.invoke("hearings:update", id, data),
    delete: (id) => ipcRenderer.invoke("hearings:delete", id),
    complete: (id, data) => ipcRenderer.invoke("hearings:complete", id, data),
    adjourn: (id, data) => ipcRenderer.invoke("hearings:adjourn", id, data),
    reschedule: (id, data) => ipcRenderer.invoke("hearings:reschedule", id, data),
    checkConflicts: (data) => ipcRenderer.invoke("hearings:checkConflicts", data),
    stats: () => ipcRenderer.invoke("hearings:stats")
  },
  tasks: {
    list: (params) => ipcRenderer.invoke("tasks:list", params),
    get: (id) => ipcRenderer.invoke("tasks:get", id),
    create: (data) => ipcRenderer.invoke("tasks:create", data),
    update: (id, data) => ipcRenderer.invoke("tasks:update", id, data),
    complete: (id, data) => ipcRenderer.invoke("tasks:complete", id, data),
    cancel: (id) => ipcRenderer.invoke("tasks:cancel", id),
    reopen: (id) => ipcRenderer.invoke("tasks:reopen", id),
    changeDeadline: (id, data) => ipcRenderer.invoke("tasks:changeDeadline", id, data),
    stats: () => ipcRenderer.invoke("tasks:stats")
  },
  documents: {
    list: (params) => ipcRenderer.invoke("documents:list", params),
    get: (id) => ipcRenderer.invoke("documents:get", id),
    upload: (metadata) => ipcRenderer.invoke("documents:upload", metadata),
    uploadVersion: (id) => ipcRenderer.invoke("documents:uploadVersion", id),
    updateMetadata: (id, data) => ipcRenderer.invoke("documents:updateMetadata", id, data),
    archive: (id) => ipcRenderer.invoke("documents:archive", id),
    restore: (id) => ipcRenderer.invoke("documents:restore", id),
    delete: (id) => ipcRenderer.invoke("documents:delete", id),
    open: (id) => ipcRenderer.invoke("documents:open", id),
    export: (id) => ipcRenderer.invoke("documents:export", id),
    restoreVersion: (documentId, versionId) => ipcRenderer.invoke("documents:restoreVersion", documentId, versionId),
    checkIntegrity: (id) => ipcRenderer.invoke("documents:checkIntegrity", id),
    checkAllIntegrity: () => ipcRenderer.invoke("documents:checkAllIntegrity")
  },
  finance: {
    listInvoices: (params) => ipcRenderer.invoke("finance:listInvoices", params),
    createInvoice: (data) => ipcRenderer.invoke("finance:createInvoice", data),
    getInvoice: (id) => ipcRenderer.invoke("finance:getInvoice", id),
    listPayments: (params) => ipcRenderer.invoke("finance:listPayments", params),
    createPayment: (data) => ipcRenderer.invoke("finance:createPayment", data),
    listExpenses: (params) => ipcRenderer.invoke("finance:listExpenses", params),
    createExpense: (data) => ipcRenderer.invoke("finance:createExpense", data),
    getCaseFinancials: (caseId) => ipcRenderer.invoke("finance:getCaseFinancials", caseId),
    getClientFinancials: (clientId) => ipcRenderer.invoke("finance:getClientFinancials", clientId),
    generateReceipt: (paymentId) => ipcRenderer.invoke("finance:generateReceipt", paymentId),
    generateInvoicePDF: (invoiceId) => ipcRenderer.invoke("finance:generateInvoicePDF", invoiceId)
  },
  team: {
    listUsers: (filter, search) => ipcRenderer.invoke("team:listUsers", filter, search),
    getUser: (id) => ipcRenderer.invoke("team:getUser", id),
    createUser: (data) => ipcRenderer.invoke("team:createUser", data),
    updateUser: (id, data) => ipcRenderer.invoke("team:updateUser", id, data),
    changePassword: (userId, newPassword) => ipcRenderer.invoke("team:changePassword", userId, newPassword),
    updateStatus: (userId, status) => ipcRenderer.invoke("team:updateStatus", userId, status),
    getUserWorkload: (userId) => ipcRenderer.invoke("team:getUserWorkload", userId)
  },
  roles: {
    listRoles: () => ipcRenderer.invoke("roles:listRoles"),
    getRole: (id) => ipcRenderer.invoke("roles:getRole", id),
    createRole: (data, permissionIds) => ipcRenderer.invoke("roles:createRole", data, permissionIds),
    updateRole: (id, data, permissionIds) => ipcRenderer.invoke("roles:updateRole", id, data, permissionIds),
    deleteRole: (id) => ipcRenderer.invoke("roles:deleteRole", id),
    listAvailablePermissions: () => ipcRenderer.invoke("roles:listAvailablePermissions")
  },
  settings: {
    getSettings: () => ipcRenderer.invoke("settings:getSettings"),
    updateSetting: (key, value, category) => ipcRenderer.invoke("settings:updateSetting", key, value, category),
    updateSettings: (settingsArray) => ipcRenderer.invoke("settings:updateSettings", settingsArray)
  },
  audit: {
    listLogs: (filters) => ipcRenderer.invoke("audit:listLogs", filters)
  },
  notifications: {
    list: () => ipcRenderer.invoke("notifications:list"),
    listUnread: () => ipcRenderer.invoke("notifications:listUnread"),
    unread: () => ipcRenderer.invoke("notifications:unread"),
    markRead: (id) => ipcRenderer.invoke("notifications:markRead", id),
    markAllRead: () => ipcRenderer.invoke("notifications:markAllRead")
  },
  dashboard: {
    getSummary: () => ipcRenderer.invoke("dashboard:getSummary"),
    getMetrics: () => ipcRenderer.invoke("dashboard:getMetrics")
  },
  search: {
    globalSearch: (query, limit) => ipcRenderer.invoke("search:global", query, limit)
  },
  timeline: {
    getCaseTimeline: (caseId) => ipcRenderer.invoke("timeline:getCase", caseId),
    getClientTimeline: (clientId) => ipcRenderer.invoke("timeline:getClient", clientId)
  },
  reports: {
    getReportData: (category, reportName, filters) => ipcRenderer.invoke("reports:getReportData", category, reportName, filters),
    exportReport: (category, reportName, format, filters) => ipcRenderer.invoke("reports:exportReport", category, reportName, format, filters)
  },
  backup: {
    createBackup: () => ipcRenderer.invoke("backup:create"),
    validateBackup: (path) => ipcRenderer.invoke("backup:validate", path),
    restoreBackup: (path) => ipcRenderer.invoke("backup:restore", path),
    logicalImport: (entity, path) => ipcRenderer.invoke("backup:import", { entity, path })
  },
  courts: {
    list: (params) => ipcRenderer.invoke("courts:list", params),
    get: (id) => ipcRenderer.invoke("courts:get", id),
    create: (data) => ipcRenderer.invoke("courts:create", data),
    update: (id, data) => ipcRenderer.invoke("courts:update", id, data),
    delete: (id) => ipcRenderer.invoke("courts:delete", id)
  },
  judges: {
    list: (params) => ipcRenderer.invoke("judges:list", params),
    get: (id) => ipcRenderer.invoke("judges:get", id),
    create: (data) => ipcRenderer.invoke("judges:create", data),
    update: (id, data) => ipcRenderer.invoke("judges:update", id, data),
    delete: (id) => ipcRenderer.invoke("judges:delete", id)
  },
  ocr: {
    processDocument: (docId) => ipcRenderer.invoke("api:ocr:processDocument", docId),
    getJobStatus: (docId) => ipcRenderer.invoke("api:ocr:getJobStatus", docId)
  },
  communications: {
    listTemplates: (params) => ipcRenderer.invoke("communications:listTemplates", params),
    getTemplate: (id) => ipcRenderer.invoke("communications:getTemplate", id),
    createTemplate: (data) => ipcRenderer.invoke("communications:createTemplate", data),
    updateTemplate: (id, data) => ipcRenderer.invoke("communications:updateTemplate", id, data),
    deleteTemplate: (id) => ipcRenderer.invoke("communications:deleteTemplate", id),
    renderTemplate: (templateId, context) => ipcRenderer.invoke("communications:renderTemplate", templateId, context),
    openWhatsApp: (data) => ipcRenderer.invoke("communications:openWhatsApp", data),
    list: (params) => ipcRenderer.invoke("communications:list", params),
    prepare: (data) => ipcRenderer.invoke("communications:prepare", data),
    logWhatsApp: (data) => ipcRenderer.invoke("communications:logWhatsApp", data)
  },
  ai: {
    chat: (conversationId, message, contextData) => ipcRenderer.invoke("ai:chat", conversationId, message, contextData),
    getConversations: () => ipcRenderer.invoke("ai:getConversations"),
    saveSettings: (key) => ipcRenderer.invoke("ai:saveSettings", key)
  }
});
