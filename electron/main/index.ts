import 'dotenv/config';
import { app, BrowserWindow, ipcMain, nativeImage } from 'electron';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { initDB, db } from './db/index';
import { roles } from './db/schema';
import { logger } from './logger';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;
const RENDERER_DIST = path.join(__dirname, '../../dist');

let mainWindow: BrowserWindow | null = null;

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    logger.info('App', 'Second instance detected, focusing main window');
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function getAppIcon() {
  const iconPaths = [
    path.join(__dirname, '../../resources/icon.ico'),
    path.join(__dirname, '../../resources/icon.png'),
    path.join(__dirname, '../../build/icon.ico'),
    path.join(__dirname, '../../build/icon.png')
  ];
  
  for (const p of iconPaths) {
    if (fs.existsSync(p)) return nativeImage.createFromPath(p);
  }
  
  // Programmatic fallback (1x1 transparent png)
  return nativeImage.createFromBuffer(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==', 'base64'));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    center: true,
    show: true,
    alwaysOnTop: true,
    icon: getAppIcon(),
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show();
    mainWindow?.focus();
    mainWindow?.setAlwaysOnTop(false);
  });

  if (VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(RENDERER_DIST, 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

import { registerAuthIPC } from './auth/ipc';
import { registerClientHandlers } from './clients/ipc';
import { registerCaseIPC } from './cases/ipc';
import { registerHearingIpcHandlers } from './hearings/ipc';
import { registerTaskIPC } from './tasks/ipc';
import { registerDocumentIPC } from './documents/ipc';
import { registerFinanceIPC } from './finance/ipc';
import { registerTeamIPC } from './team/ipc';
import { registerNotificationIPC } from './notifications/ipc';
import { registerDashboardIPC } from './dashboard/ipc';
import { registerRolesIPC } from './roles/ipc';
import { registerSettingsIPC } from './settings/ipc';
import { registerAuditIPC } from './audit/ipc';
import { setupSearchHandlers } from './search/ipc';
import { setupTimelineHandlers } from './timeline/ipc';
import { registerReportsIPC } from './reports/ipc';
import { registerBackupIPC } from './backup/ipc';
import { registerCourtsIPC } from './courts/ipc';
import { registerJudgesIPC } from './judges/ipc';
import { registerOcrIPC } from './ocr/ipc';
import { startWorker } from './notifications/worker';
import { registerCommunicationsIPC } from './communications/ipc';
import { registerAiIPC } from './ai/ipc';

app.whenReady().then(() => {
  logger.info('App', 'Application is ready, initializing database');
  try {
    initDB();
  } catch (err) {
    logger.error('Database', 'CRITICAL ERROR: Failed to initialize SQLite Database:', err);
  }

  registerAuthIPC();
  registerClientHandlers();
  registerCaseIPC();
  registerHearingIpcHandlers();
  registerTaskIPC();
  registerDocumentIPC();
  registerFinanceIPC();
  registerTeamIPC();
  registerNotificationIPC();
  registerDashboardIPC();
  registerRolesIPC();
  registerSettingsIPC();
  registerAuditIPC();
  setupSearchHandlers();
  setupTimelineHandlers();
  registerReportsIPC();
  registerBackupIPC();
  registerCourtsIPC();
  registerJudgesIPC();
  registerOcrIPC();
  registerCommunicationsIPC();
  registerAiIPC();

  try {
    startWorker();
  } catch (e) {
    console.error('Failed to start notification worker', e);
  }

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('system:getHealth', () => {
  try {
    const res = db.select({ count: roles.id }).from(roles).all();
    return { bridge: true, electron: true, database: true };
  } catch (err) {
    return { bridge: true, electron: true, database: false, error: String(err) };
  }
});
