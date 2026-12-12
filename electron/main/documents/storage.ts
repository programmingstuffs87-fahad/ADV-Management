import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { getUserDataPath } from '../db/index';

export const documentStorage = {
  getStorageDir(): string {
    if (process.env.DOCUMENTS_PATH) {
      return process.env.DOCUMENTS_PATH;
    }
    const userDataPath = getUserDataPath();
    return path.join(userDataPath, 'documents');
  },

  async initStorage(): Promise<void> {
    const dir = this.getStorageDir();
    try {
      await fs.access(dir);
    } catch {
      await fs.mkdir(dir, { recursive: true });
    }
  },

  async saveFile(sourcePath: string, caseId: string | null): Promise<{ storedName: string; relativePath: string; checksum: string; size: number; mimeType: string }> {
    await this.initStorage();
    
    // Hash and metadata
    const fileBuffer = await fs.readFile(sourcePath);
    const checksum = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    const size = fileBuffer.length;
    const ext = path.extname(sourcePath).toLowerCase();
    
    // Derive simple mime
    let mimeType = 'application/octet-stream';
    if (ext === '.pdf') mimeType = 'application/pdf';
    else if (ext === '.doc') mimeType = 'application/msword';
    else if (ext === '.docx') mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    else if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
    else if (ext === '.png') mimeType = 'image/png';
    else if (ext === '.txt') mimeType = 'text/plain';

    // Build storage path
    const storedName = `${crypto.randomUUID()}${ext}`;
    const relativePath = caseId ? path.join(caseId, storedName) : storedName;
    const destPath = path.join(this.getStorageDir(), relativePath);

    // Ensure case subfolder exists
    if (caseId) {
      await fs.mkdir(path.dirname(destPath), { recursive: true });
    }

    await fs.writeFile(destPath, fileBuffer);

    return { storedName, relativePath, checksum, size, mimeType };
  },

  async deleteFile(relativePath: string): Promise<void> {
    const filePath = this.resolvePath(relativePath);
    try {
      await fs.unlink(filePath);
    } catch (err: any) {
      // Ignore if already deleted
      if (err.code !== 'ENOENT') throw err;
    }
  },

  resolvePath(relativePath: string): string {
    // Prevent path traversal
    const safePath = path.normalize(relativePath).replace(/^(\.\.[\/\\])+/, '');
    return path.join(this.getStorageDir(), safePath);
  }
};
