import { db } from '../db/index';
import { documents, documentVersions, documentOcrJobs, documentPages } from '../db/schema';
import { eq, desc } from 'drizzle-orm';
import { extractText } from './ocr.engine';
import { documentStorage } from '../documents/storage';
import crypto from 'node:crypto';

export class OcrService {
  async processDocument(docId: string): Promise<string> {
    const doc = db.select().from(documents).where(eq(documents.id, docId)).get();
    if (!doc) throw new Error('Document not found');
    
    const version = db.select().from(documentVersions)
      .where(eq(documentVersions.documentId, docId))
      .orderBy(desc(documentVersions.versionNumber))
      .get();
      
    if (!version) throw new Error('Document version not found');

    const jobId = crypto.randomUUID();
    
    // Create job record
    db.insert(documentOcrJobs).values({
      id: jobId,
      documentId: docId,
      versionId: version.id,
      status: 'queued',
      startedAt: new Date().toISOString()
    }).run();

    // Kick off background processing
    this.runJob(jobId, version).catch(console.error);

    return jobId;
  }

  async getJobStatus(docId: string) {
    return db.select().from(documentOcrJobs)
      .where(eq(documentOcrJobs.documentId, docId))
      .orderBy(desc(documentOcrJobs.startedAt))
      .get();
  }

  private async runJob(jobId: string, version: any) {
    try {
      db.update(documentOcrJobs)
        .set({ status: 'processing' })
        .where(eq(documentOcrJobs.id, jobId))
        .run();

      const filePath = documentStorage.resolvePath(version.relativePath);
      const mimeType = version.mimeType || 'application/octet-stream';

      const result = await extractText(filePath, mimeType);

      if (result.status === 'failed') {
        db.update(documentOcrJobs)
          .set({ status: 'failed', error: result.error, completedAt: new Date().toISOString() })
          .where(eq(documentOcrJobs.id, jobId))
          .run();
        return;
      }

      // Insert pages natively
      for (const page of result.pages) {
        db.insert(documentPages).values({
          id: crypto.randomUUID(),
          documentId: version.documentId,
          versionId: version.id,
          pageNumber: page.pageNumber,
          textContent: page.textContent,
          status: page.status,
          confidence: page.confidence ? Math.round(page.confidence) : null,
          createdAt: new Date().toISOString()
        }).run();
      }

      db.update(documentOcrJobs)
        .set({
          status: result.status,
          totalPages: result.pages.length,
          processedPages: result.pages.filter(p => p.status === 'good').length,
          failedPages: result.pages.filter(p => p.status === 'failed' || p.status === 'review').length,
          completedAt: new Date().toISOString()
        })
        .where(eq(documentOcrJobs.id, jobId))
        .run();

    } catch (error: any) {
      db.update(documentOcrJobs)
        .set({ status: 'failed', error: error.message, completedAt: new Date().toISOString() })
        .where(eq(documentOcrJobs.id, jobId))
        .run();
    }
  }
}

export const ocrService = new OcrService();
