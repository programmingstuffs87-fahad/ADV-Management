import { createRequire } from 'node:module';

const req = createRequire(process.cwd() + '/package.json');

export function getElectron(): any {
  if (process.versions && (process.versions as any).electron) {
    try {
      const electron = req('electron');
      if (typeof electron === 'object' && electron !== null) {
        return electron;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function isElectron(): boolean {
  return !!(process.versions && (process.versions as any).electron);
}

export function getElectronApp(): any {
  const electron = getElectron();
  return electron?.app || null;
}

export function getElectronDialog(): any {
  const electron = getElectron();
  return electron?.dialog || null;
}

export function getElectronShell(): any {
  const electron = getElectron();
  return electron?.shell || null;
}

export function getElectronBrowserWindow(): any {
  const electron = getElectron();
  return electron?.BrowserWindow || null;
}
