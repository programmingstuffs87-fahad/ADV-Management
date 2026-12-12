import { eq, desc, asc, like, or, and, sql } from 'drizzle-orm';
import { db } from '../db';
import { documents, documentVersions, cases, clients, users, auditLogs } from '../db/schema';
import crypto from 'node:crypto';

export const documentRepository = {
  async list(filter: any = {}): Promise<{ data: any[], total: number }> {
    const conditions = [];

    if (filter.caseId) conditions.push(eq(documents.caseId, filter.caseId));
    if (filter.clientId) conditions.push(eq(documents.clientId, filter.clientId));
    if (filter.status) conditions.push(eq(documents.status, filter.status));
    if (filter.category) conditions.push(eq(documents.category, filter.category));
    
    if (filter.search) {
      const searchTerm = `%${filter.search}%`;
      conditions.push(
        or(
          like(documents.name, searchTerm),
          like(documents.originalFilename, searchTerm),
          like(documents.description, searchTerm)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const rows = db
      .select({
        doc: documents,
        case: cases,
        client: clients,
        user: users
      })
      .from(documents)
      .leftJoin(cases, eq(documents.caseId, cases.id))
      .leftJoin(clients, eq(documents.clientId, clients.id))
      .leftJoin(users, eq(documents.uploadedById, users.id))
      .where(whereClause)
      .orderBy(desc(documents.createdAt))
      .all();

    return {
      data: rows.map(r => this.mapToDto(r)),
      total: rows.length
    };
  },

  async getById(id: string): Promise<any> {
    const result = db
      .select({
        doc: documents,
        case: cases,
        client: clients,
        user: users
      })
      .from(documents)
      .leftJoin(cases, eq(documents.caseId, cases.id))
      .leftJoin(clients, eq(documents.clientId, clients.id))
      .leftJoin(users, eq(documents.uploadedById, users.id))
      .where(eq(documents.id, id))
      .get();
      
    if (!result) return null;

    const versions = db
      .select()
      .from(documentVersions)
      .where(eq(documentVersions.documentId, id))
      .orderBy(desc(documentVersions.versionNumber))
      .all();

    return {
      ...this.mapToDto(result),
      versions: versions
    };
  },

  async create(data: any, userId: string): Promise<any> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    
    db.transaction((tx) => {
      tx.insert(documents).values({
        id,
        ...data,
        uploadedById: userId,
        createdAt: now,
        updatedAt: now
      }).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'create',
        entityType: 'document',
        entityId: id,
        timestamp: now,
      }).run();
    });
    
    return this.getById(id);
  },

  async update(id: string, data: any, userId: string): Promise<any> {
    const now = new Date().toISOString();
    
    db.transaction((tx) => {
      tx.update(documents).set({ ...data, updatedAt: now }).where(eq(documents.id, id)).run();

      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'update',
        entityType: 'document',
        entityId: id,
        timestamp: now,
      }).run();
    });

    return this.getById(id);
  },

  async createVersion(data: any): Promise<any> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.insert(documentVersions).values({
      id,
      ...data,
      createdAt: now
    }).run();
  },

  
  async getVersions(documentId: string): Promise<any[]> {
    return db.select()
      .from(documentVersions)
      .leftJoin(users, eq(documentVersions.uploadedById, users.id))
      .where(eq(documentVersions.documentId, documentId))
      .orderBy(desc(documentVersions.versionNumber))
      .all();
  },

  async delete(id: string, userId: string): Promise<void> {
    const now = new Date().toISOString();
    db.transaction((tx) => {
      tx.delete(documentVersions).where(eq(documentVersions.documentId, id)).run();
      tx.delete(documents).where(eq(documents.id, id)).run();
      
      tx.insert(auditLogs).values({
        id: crypto.randomUUID(),
        userId,
        action: 'delete',
        entityType: 'document',
        entityId: id,
        timestamp: now,
      }).run();
    });
  },

  formatBytes(bytes: number) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  },

  mapToDto(row: any) {
    let type = 'FILE';
    if (row.doc.originalFilename) {
      const parts = row.doc.originalFilename.split('.');
      if (parts.length > 1) {
        type = parts[parts.length - 1].toUpperCase();
      }
    }

    return {
      id: row.doc.id,
      name: row.doc.name,
      description: row.doc.description || '',
      filename: row.doc.filename,
      originalFilename: row.doc.originalFilename,
      relativePath: row.doc.relativePath,
      caseId: row.doc.caseId || undefined,
      caseNumber: row.case?.caseNumber || '',
      clientId: row.doc.clientId || row.case?.clientId || undefined,
      clientName: row.client?.name || '',
      taskId: row.doc.taskId || undefined,
      hearingId: row.doc.hearingId || undefined,
      category: row.doc.category,
      documentType: row.doc.documentType,
      status: row.doc.status,
      versionNumber: row.doc.versionNumber,
      type: type,
      size: row.doc.fileSize ? this.formatBytes(row.doc.fileSize) : 'Unknown',
      uploadedBy: row.user?.name || 'System',
      uploadedAt: row.doc.createdAt.split('T')[0],
      tags: [row.doc.documentType],
      checksum: row.doc.checksum,
    };
  }
};
