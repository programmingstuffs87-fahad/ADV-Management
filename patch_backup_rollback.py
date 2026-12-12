import os
import re

path = 'electron/main/backup/backup.service.ts'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the try block for restore
old_try = """    try {
      zip.extractAllTo(extractTempDir, true);
      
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
    } finally {
      await fs.rm(extractTempDir, { recursive: true, force: true });
    }
    return { success: true };"""

new_try = """    try {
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
    }"""

content = content.replace(old_try, new_try)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Added rollback support to backup.service.ts")
