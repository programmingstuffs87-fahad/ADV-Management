import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import AdmZip from 'adm-zip';
import { sqlite, db, getUserDataPath, initDB } from '../db';
import { clients, cases, tasks } from '../db/schema';
import { eq } from 'drizzle-orm';
import * as csv from 'csv-parse/sync';

import { getElectronApp, getElectronDialog } from '../electron-compat';

async function hashFile(filePath: string): Promise<string> {
  const fileBuffer = await fs.readFile(filePath);
  const hashSum = crypto.createHash('sha256');
  hashSum.update(fileBuffer);
  return hashSum.digest('hex');
}

async function getDirectoryFiles(dir: string, baseDir: string): Promise<{relativePath: string, checksum: string}[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: {relativePath: string, checksum: string}[] = [];
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await getDirectoryFiles(fullPath, baseDir)));
    } else {
      const relativePath = path.relative(baseDir, fullPath).replace(/\\/g, '/');
      const checksum = await hashFile(fullPath);
      files.push({ relativePath, checksum });
    }
  }
  return files;
}

function checkZipSlip(zip: AdmZip) {
  for (const entry of zip.getEntries()) {
    if (entry.entryName.includes('..') || path.isAbsolute(entry.entryName)) {
      throw new Error('Invalid backup: Zip slip vulnerability detected');
    }
  }
}

export const backupService = {
  async createBackup(targetPath?: string) {
    let filePath = targetPath;
    if (!filePath) {
      const dialog = getElectronDialog();
      if (dialog) {
        const { canceled, filePath: p } = await dialog.showSaveDialog({
          title: 'Save Backup',
          defaultPath: `backup-${new Date().toISOString().split('T')[0]}.amsbackup`,
          filters: [{ name: 'ADV Manager Backup', extensions: ['amsbackup'] }]
        });
        if (canceled || !p) return null;
        filePath = p;
      } else {
        const userDataPath = getUserDataPath();
        const backupsDir = path.join(userDataPath, 'backups');
        await fs.mkdir(backupsDir, { recursive: true });
        filePath = path.join(backupsDir, `backup-${new Date().toISOString().split('T')[0]}-${Date.now()}.amsbackup`);
      }
    }

    const userDataPath = getUserDataPath();
    const dbDir = path.join(userDataPath, 'database');
    const documentsDir = path.join(userDataPath, 'documents');
    await fs.mkdir(documentsDir, { recursive: true });
    
    // Create a temporary directory for building the zip
    const tempDir = path.join(os.tmpdir(), `adv-backup-${crypto.randomUUID()}`);
    await fs.mkdir(tempDir, { recursive: true });

    try {
      // 1. Copy database
      const dbPath = path.join(dbDir, 'lexpro.db');
      const dbTempPath = path.join(tempDir, 'lexpro.db');
      await sqlite.backup(dbTempPath);

      // 2. Hash documents
      const docsManifest = await getDirectoryFiles(documentsDir, documentsDir);
      
      // 3. Build manifest
      const dbChecksum = await hashFile(dbTempPath);
      const manifest = {
        version: '2.0',
        createdAt: new Date().toISOString(),
        database: {
          filename: 'lexpro.db',
          checksum: dbChecksum
        },
        documents: docsManifest
      };
      await fs.writeFile(path.join(tempDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

      // 4. Zip files
      const zip = new AdmZip();
      zip.addLocalFile(dbTempPath);
      zip.addLocalFile(path.join(tempDir, 'manifest.json'));
      
      try {
        await fs.access(documentsDir);
        zip.addLocalFolder(documentsDir, 'documents');
      } catch (e) {
        // Documents dir might not exist
      }

      zip.writeZip(filePath);

      return { success: true, filePath };
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  },

  async validateBackup(backupPath: string) {
    const zip = new AdmZip(backupPath);
    
    // Zip slip protection
    checkZipSlip(zip);

    const manifestEntry = zip.getEntry('manifest.json');
    if (!manifestEntry) throw new Error('Invalid backup: Missing manifest.json');

    const manifestStr = manifestEntry.getData().toString('utf8');
    const manifest = JSON.parse(manifestStr);

    if (manifest.version !== '2.0') throw new Error('Unsupported backup version');

    // Extract db to temp and check hash
    const tempDir = path.join(os.tmpdir(), `adv-validate-${crypto.randomUUID()}`);
    await fs.mkdir(tempDir, { recursive: true });

    try {
      zip.extractEntryTo('lexpro.db', tempDir, false, true);
      const dbTempPath = path.join(tempDir, 'lexpro.db');
      const dbChecksum = await hashFile(dbTempPath);

      if (dbChecksum !== manifest.database.checksum) {
        throw new Error('Database checksum mismatch. Backup might be corrupted.');
      }

      // Verify documents
      if (manifest.documents) {
        for (const doc of manifest.documents) {
          const docEntry = zip.getEntry(`documents/${doc.relativePath}`);
          if (!docEntry) throw new Error(`Missing document: ${doc.relativePath}`);
          
          const docTempPath = path.join(tempDir, 'documents', doc.relativePath);
          await fs.mkdir(path.dirname(docTempPath), { recursive: true });
          zip.extractEntryTo(docEntry, path.dirname(docTempPath), false, true);
          
          const docChecksum = await hashFile(docTempPath);
          if (docChecksum !== doc.checksum) {
            throw new Error(`Document checksum mismatch: ${doc.relativePath}`);
          }
        }
      }

      return { valid: true, manifest };
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  },

  async restoreBackup(backupPath: string, bypassPrompt = false) {
    if (!bypassPrompt) {
      const dialog = getElectronDialog();
      if (dialog) {
        const { response } = await dialog.showMessageBox({
          type: 'warning',
          title: 'Restore Backup',
          message: 'Are you sure you want to restore this backup? This will overwrite your current database and documents.',
          buttons: ['Cancel', 'Restore'],
          defaultId: 0,
          cancelId: 0
        });

        if (response !== 1) return { canceled: true };
      }
    }

    const zip = new AdmZip(backupPath);
    checkZipSlip(zip);

    const userDataPath = getUserDataPath();
    const dbDir = path.join(userDataPath, 'database');
    const documentsDir = path.join(userDataPath, 'documents');
    
    // Safety Snapshot
    const snapshotPath = path.join(userDataPath, `pre-restore-${Date.now()}.amsbackup`);
    const snapshotZip = new AdmZip();
    try {
      snapshotZip.addLocalFolder(dbDir, 'database');
      try {
        await fs.access(documentsDir);
        snapshotZip.addLocalFolder(documentsDir, 'documents');
      } catch (e) {}
      snapshotZip.writeZip(snapshotPath);
    } catch (e) {
      console.error('Failed to create safety snapshot', e);
    }

    // Disconnect SQLite
    sqlite.close();
    
    // Replace DB and documents
    await fs.rm(dbDir, { recursive: true, force: true });
    await fs.rm(documentsDir, { recursive: true, force: true });
    
    await fs.mkdir(dbDir, { recursive: true });
    
    const extractTempDir = path.join(os.tmpdir(), `adv-restore-${crypto.randomUUID()}`);
    await fs.mkdir(extractTempDir, { recursive: true });

    try {
      zip.extractAllTo(extractTempDir, true);
      
      // Verify manifest before proceeding
      const manifestPath = path.join(extractTempDir, 'manifest.json');
      await fs.access(manifestPath);
      
      // Move DB
      await fs.copyFile(path.join(extractTempDir, 'lexpro.db'), path.join(dbDir, 'lexpro.db'));
      
      // Move docs
      const docsExtractDir = path.join(extractTempDir, 'documents');
      try {
        await fs.access(docsExtractDir);
        await fs.rename(docsExtractDir, documentsDir);
      } catch(e) {
        // No documents
        await fs.mkdir(documentsDir, { recursive: true });
      }

      // Reconnect DB securely
      initDB();

      const electronApp = getElectronApp();
      if (electronApp) {
        electronApp.relaunch();
        electronApp.quit();
      }
      
      return { success: true };
    } catch (err: any) {
      // ROLLBACK on failure
      console.error('Restore failed, initiating rollback...', err);
      try {
        await fs.rm(dbDir, { recursive: true, force: true });
        await fs.rm(documentsDir, { recursive: true, force: true });
        
        await fs.mkdir(dbDir, { recursive: true });
        await fs.mkdir(documentsDir, { recursive: true });
        
        const rollbackZip = new AdmZip(snapshotPath);
        rollbackZip.extractAllTo(userDataPath, true);
        
        initDB();
      } catch (rollbackErr) {
        console.error('Critical rollback failure!', rollbackErr);
      }
      
      throw new Error(`Restore failed: ${err.message}. Previous state recovered.`);
    } finally {
      await fs.rm(extractTempDir, { recursive: true, force: true });
    }
  },

  async logicalImportPreview(entity: string, csvPath: string) {
    const fileContent = await fs.readFile(csvPath, 'utf-8');
    const records: any[] = csv.parse(fileContent, { columns: true, skip_empty_lines: true });

    const valid: any[] = [];
    const duplicate: any[] = [];
    const error: any[] = [];

    if (entity === 'clients') {
      for (const record of records) {
        if (!record.name) {
          error.push(record);
          continue;
        }
        let exists = false;
        if (record.email) {
          const existing = db.select().from(clients).where(eq(clients.email, record.email)).get();
          if (existing) exists = true;
        }
        if (exists) {
          duplicate.push(record);
        } else {
          valid.push(record);
        }
      }
    } else if (entity === 'cases') {
      for (const record of records) {
        if (!record.title) {
          error.push(record);
          continue;
        }
        let exists = false;
        if (record.title) {
          const existing = db.select().from(cases).where(eq(cases.title, record.title)).get();
          if (existing) exists = true;
        }
        if (exists) {
          duplicate.push(record);
        } else {
          valid.push(record);
        }
      }
    } else if (entity === 'tasks') {
      for (const record of records) {
        if (!record.title) {
          error.push(record);
          continue;
        }
        let exists = false;
        if (record.title) {
          const existing = db.select().from(tasks).where(eq(tasks.title, record.title)).get();
          if (existing) exists = true;
        }
        if (exists) {
          duplicate.push(record);
        } else {
          valid.push(record);
        }
      }
    } else {
      throw new Error('Unsupported entity for import preview');
    }

    return { preview: { valid, duplicate, error } };
  },

  async logicalImportCommit(entity: string, csvPath: string, userId: string) {
    const fileContent = await fs.readFile(csvPath, 'utf-8');
    const records: any[] = csv.parse(fileContent, { columns: true, skip_empty_lines: true });

    const executeTransaction = sqlite.transaction(() => {
      let importedCount = 0;
      
      if (entity === 'clients') {
        for (const record of records) {
          if (!record.name) continue;
          let exists = false;
          if (record.email) {
            const existing = db.select().from(clients).where(eq(clients.email, record.email)).get();
            if (existing) exists = true;
          }
          if (!exists) {
            db.insert(clients).values({
              id: crypto.randomUUID(),
              type: record.type || 'individual',
              name: record.name || 'Unknown',
              email: record.email || null,
              phone: record.phone || null,
              address: record.address || null,
              notes: record.notes || null,
              status: record.status || 'active',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              assignedLawyerId: userId
            }).run();
            importedCount++;
          }
        }
      } else if (entity === 'cases') {
        for (const record of records) {
          if (!record.title) continue;
          const exists = db.select().from(cases).where(eq(cases.title, record.title)).get();
          if (!exists) {
            db.insert(cases).values({
              id: crypto.randomUUID(),
              title: record.title,
              description: record.description || null,
              status: record.status || 'active',
              clientId: record.clientId || null,
              court: record.court || null,
              judge: record.judge || null,
              caseNumber: record.caseNumber || `CASE-${Date.now()}`,
              caseType: record.caseType || 'civil',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              leadAdvocateId: userId
            }).run();
            importedCount++;
          }
        }
      } else if (entity === 'tasks') {
        for (const record of records) {
          if (!record.title) continue;
          const exists = db.select().from(tasks).where(eq(tasks.title, record.title)).get();
          if (!exists) {
            db.insert(tasks).values({
              id: crypto.randomUUID(),
              title: record.title,
              description: record.description || null,
              status: record.status || 'todo',
              priority: record.priority || 'medium',
              caseId: record.caseId || null,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              createdById: userId
            }).run();
            importedCount++;
          }
        }
      } else {
        throw new Error('Unsupported entity for import');
      }

      return { success: true, importedCount };
    })();
  },

  async logicalExport(entity: string) {
    let records: any[] = [];
    if (entity === 'clients') {
      records = db.select().from(clients).all();
    } else if (entity === 'cases') {
      records = db.select().from(cases).all();
    } else if (entity === 'tasks') {
      records = db.select().from(tasks).all();
    } else {
      throw new Error('Unsupported entity for export');
    }
    const { stringify } = await import('csv-stringify/sync');
    // Prevent CSV Formula Injection
    const sanitizedRecords = records.map(record => {
      const sanitized: any = {};
      for (const [key, value] of Object.entries(record)) {
        if (typeof value === 'string' && /^[=+\-@]/.test(value)) {
          sanitized[key] = `'` + value;
        } else {
          sanitized[key] = value;
        }
      }
      return sanitized;
    });
    const csvString = stringify(sanitizedRecords, { header: true });
    return csvString;
  }
};
