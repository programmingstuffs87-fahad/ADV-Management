import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { documentRepository } from './document.repository';
import { DocumentValidation } from './document.validation';
import { db, getUserDataPath } from '../db';
import { cases } from '../db/schema';
import { eq } from 'drizzle-orm';

import { getElectronDialog, getElectronShell } from '../electron-compat';

async function safeCopyFile(sourcePath: string, destDir: string): Promise<{ storedName: string, relativePath: string, size: number, checksum: string, mimeType: string }> {
  const originalFilename = path.basename(sourcePath);
  const ext = path.extname(originalFilename);
  const storedName = `${crypto.randomUUID()}${ext}`;
  const dateFolder = new Date().toISOString().split('T')[0].substring(0, 7); // YYYY-MM
  
  const targetDir = path.join(destDir, dateFolder);
  await fs.mkdir(targetDir, { recursive: true });
  
  const targetPath = path.join(targetDir, storedName);
  await fs.copyFile(sourcePath, targetPath);
  
  const stats = await fs.stat(targetPath);
  const fileBuffer = await fs.readFile(targetPath);
  const hashSum = crypto.createHash('sha256');
  hashSum.update(fileBuffer);
  const checksum = hashSum.digest('hex');
  
  const relativePath = path.join(dateFolder, storedName).replace(/\\/g, '/');
  
  return {
    storedName,
    relativePath,
    size: stats.size,
    checksum,
    mimeType: 'application/octet-stream' // generic
  };
}

export const documentService = {
  async upload(metadata: any, userId: string) {
    if (metadata && metadata.filePath) {
      return this.uploadWithFile(metadata.filePath, metadata, userId);
    }
    const dialog = getElectronDialog();
    if (!dialog) {
      throw new Error('Desktop dialog not available in web mode. Please provide filePath in metadata.');
    }
    const { canceled, filePaths } = await dialog.showOpenDialog({
      title: 'Select Document to Upload',
      properties: ['openFile']
    });

    if (canceled || filePaths.length === 0) {
      return null;
    }

    const sourcePath = filePaths[0];
    return this.uploadWithFile(sourcePath, metadata, userId);
  },

  async uploadWithFile(filePath: string, metadata: any, userId: string) {
    const originalFilename = path.basename(filePath);
    
    // Validate parents if provided
    let finalClientId = metadata.clientId;
    if (metadata.caseId) {
      const caseRecord = db.select().from(cases).where(eq(cases.id, metadata.caseId)).get();
      if (!caseRecord) throw new Error('Invalid case ID');
      finalClientId = caseRecord.clientId || undefined;
    }

    const payload = DocumentValidation.uploadSchema.parse({
      ...metadata,
      clientId: finalClientId
    });

    const userDataPath = getUserDataPath();
    const documentsDir = path.join(userDataPath, 'documents');
    
    const storedInfo = await safeCopyFile(filePath, documentsDir);

        const dbPayload = {
      ...payload,
      name: payload.name || originalFilename,
      filename: storedInfo.storedName,
      originalFilename,
      relativePath: storedInfo.relativePath,
      mimeType: storedInfo.mimeType,
      fileSize: storedInfo.size,
      checksum: storedInfo.checksum,
      versionNumber: 1,
      status: 'active'
    };

    const doc = await documentRepository.create(dbPayload, userId);
    
    // Also save it to versions so FKs like OCR can attach to it
    await documentRepository.createVersion({
      documentId: doc.id,
      versionNumber: 1,
      filename: storedInfo.storedName,
      originalFilename,
      relativePath: storedInfo.relativePath,
      mimeType: storedInfo.mimeType,
      fileSize: storedInfo.size,
      checksum: storedInfo.checksum,
      uploadedById: userId
    });
    
    return doc;
  },

  async uploadVersion(documentId: string, userId: string, customFilePath?: string) {
    const existing = await documentRepository.getById(documentId);
    if (!existing) throw new Error('Document not found');

    let sourcePath = customFilePath;
    if (!sourcePath) {
      const dialog = getElectronDialog();
      if (!dialog) {
        throw new Error('Desktop dialog not available in web mode. Please provide customFilePath.');
      }
      const { canceled, filePaths } = await dialog.showOpenDialog({
        title: 'Select New Version to Upload',
        properties: ['openFile']
      });

      if (canceled || filePaths.length === 0) {
        return null;
      }
      sourcePath = filePaths[0];
    }
    
    if (!sourcePath) return null;

    const originalFilename = path.basename(sourcePath);

    const userDataPath = getUserDataPath();
    const documentsDir = path.join(userDataPath, 'documents');
    
    const storedInfo = await safeCopyFile(sourcePath, documentsDir);
    const newVersionNumber = existing.versionNumber + 1;

    // insert into documentVersions
    await documentRepository.createVersion({
      documentId,
      versionNumber: newVersionNumber,
      filename: storedInfo.storedName,
      originalFilename,
      relativePath: storedInfo.relativePath,
      mimeType: storedInfo.mimeType,
      fileSize: storedInfo.size,
      checksum: storedInfo.checksum,
      uploadedById: userId
    });

    // update document with new file info
    return documentRepository.update(documentId, {
      filename: storedInfo.storedName,
      originalFilename,
      relativePath: storedInfo.relativePath,
      mimeType: storedInfo.mimeType,
      fileSize: storedInfo.size,
      checksum: storedInfo.checksum,
      versionNumber: newVersionNumber,
      updatedAt: new Date().toISOString()
    }, userId);
  },

  async updateMetadata(id: string, data: any, userId: string) {
    const validatedData = DocumentValidation.updateSchema.parse(data);
    if (data.caseId && data.clientId) {
      const caseRec = db.select().from(cases).where(eq(cases.id, data.caseId)).get();
      if (caseRec && caseRec.clientId !== data.clientId) {
        throw new Error('Cross-client leakage: Case does not belong to the specified client');
      }
    }
    const existing = await documentRepository.getById(id);
    if (!existing) throw new Error('Document not found');
    return documentRepository.update(id, validatedData, userId);
  },

  async archive(id: string, userId: string) {
    return documentRepository.update(id, { status: 'archived' }, userId);
  },

  async restore(id: string, userId: string) {
    return documentRepository.update(id, { status: 'active' }, userId);
  },

  async delete(id: string, userId: string) {
    const existing = await documentRepository.getById(id);
    if (!existing) throw new Error('Document not found');
    
    const userDataPath = getUserDataPath();
    const documentsDir = path.join(userDataPath, 'documents');

    // delete main file
    try {
      await fs.unlink(path.join(documentsDir, existing.relativePath));
    } catch(e) {}

    // delete version files
    if (existing.versions) {
      for (const v of existing.versions) {
        try {
          await fs.unlink(path.join(documentsDir, v.relativePath));
        } catch(e) {}
      }
    }

    await documentRepository.delete(id, userId);
    return true;
  },

  async open(id: string) {
    const doc = await documentRepository.getById(id);
    if (!doc) throw new Error('Document not found');

    const userDataPath = getUserDataPath();
    if (!doc.relativePath) throw new Error('Missing path');
      const absPath = path.join(userDataPath, 'documents', doc.relativePath);
    
    const shell = getElectronShell();
    if (shell) {
      const error = await shell.openPath(absPath);
      if (error) {
        throw new Error(`Failed to open document: ${error}`);
      }
    }
    return { success: true, path: absPath, relativePath: doc.relativePath };
  },

  async export(id: string, customDestination?: string) {
    const doc = await documentRepository.getById(id);
    if (!doc) throw new Error('Document not found');

    const userDataPath = getUserDataPath();
    if (!doc.relativePath) throw new Error('Missing path');
      const sourcePath = path.join(userDataPath, 'documents', doc.relativePath);
    
    let filePath = customDestination;
    if (!filePath) {
      const dialog = getElectronDialog();
      if (!dialog) throw new Error('Save dialog only available in desktop mode or provide custom destination');
      const { canceled, filePath: savePath } = await dialog.showSaveDialog({
        title: 'Export Document',
        defaultPath: doc.originalFilename || doc.name
      });

      if (canceled || !savePath) return false;
      filePath = savePath;
    }
    
    if (!filePath) return false;

    await fs.copyFile(sourcePath, filePath);
    return true;
  },

  async restoreVersion(documentId: string, versionId: string, userId: string) {
    const existingDoc = await documentRepository.getById(documentId);
    if (!existingDoc) throw new Error('Document not found');
    
    const versionToRestore = existingDoc.versions?.find((v: any) => v.id === versionId);
    if (!versionToRestore) throw new Error('Version not found');

    const userDataPath = getUserDataPath();
    if (!versionToRestore.relativePath) throw new Error('Missing path');
      const sourcePath = path.join(userDataPath, 'documents', versionToRestore.relativePath);
    
    // Copy the old version file to a new physical file for the new current version
    const documentsDir = path.join(userDataPath, 'documents');
    const storedInfo = await safeCopyFile(sourcePath, documentsDir);
    
    const newVersionNumber = existingDoc.versionNumber + 1;

    await documentRepository.createVersion({
      documentId,
      versionNumber: newVersionNumber,
      filename: storedInfo.storedName,
      originalFilename: versionToRestore.originalFilename,
      relativePath: storedInfo.relativePath,
      mimeType: storedInfo.mimeType,
      fileSize: storedInfo.size,
      checksum: storedInfo.checksum,
      uploadedById: userId
    });

    return documentRepository.update(documentId, {
      filename: storedInfo.storedName,
      originalFilename: versionToRestore.originalFilename,
      relativePath: storedInfo.relativePath,
      mimeType: storedInfo.mimeType,
      fileSize: storedInfo.size,
      checksum: storedInfo.checksum,
      versionNumber: newVersionNumber,
      updatedAt: new Date().toISOString()
    }, userId);
  },

  async checkIntegrity(id: string) {
    const doc = await documentRepository.getById(id);
    if (!doc) return { status: 'missing_db', id };

    const userDataPath = getUserDataPath();
    if (!doc.relativePath) throw new Error('Missing path');
      const absPath = path.join(userDataPath, 'documents', doc.relativePath);

    try {
      const stats = await fs.stat(absPath);
      if (stats.size !== doc.fileSize) {
        return { status: 'corrupted', id, name: doc.name, reason: 'size_mismatch' };
      }
      
      const fileBuffer = await fs.readFile(absPath);
      const hashSum = crypto.createHash('sha256');
      hashSum.update(fileBuffer);
      const checksum = hashSum.digest('hex');
      
      if (checksum !== doc.checksum) {
        return { status: 'corrupted', id, name: doc.name, reason: 'checksum_mismatch' };
      }
      
      return { status: 'healthy', id, name: doc.name };
    } catch (e: any) {
      if (e.code === 'ENOENT') {
        return { status: 'missing', id, name: doc.name };
      }
      return { status: 'error', id, name: doc.name, reason: e.message };
    }
  },

  async checkAllIntegrity() {
    const allDocs = await documentRepository.list({});
    const results = [];
    for (const doc of allDocs.data) {
      results.push(await this.checkIntegrity(doc.id));
    }
    return results;
  },

  async getById(id: string) {
    return documentRepository.getById(id);
  },

  async list(filter: any) {
    const validatedFilter = DocumentValidation.filterSchema.parse(filter || {});
    return documentRepository.list(validatedFilter);
  }
};
