import fs from 'node:fs';
import path from 'node:path';
import { getUserDataPath } from './db/index';

let logStream: fs.WriteStream | null = null;

function getLogFile() {
  const userData = getUserDataPath();
  const logsDir = path.join(userData, 'logs');
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }
  return path.join(logsDir, 'ams.log');
}

export const logger = {
  info: (context: string, message: string, ...args: any[]) => log('INFO', context, message, ...args),
  warn: (context: string, message: string, ...args: any[]) => log('WARN', context, message, ...args),
  error: (context: string, message: string, ...args: any[]) => log('ERROR', context, message, ...args),
  debug: (context: string, message: string, ...args: any[]) => log('DEBUG', context, message, ...args),
};

import { getElectronApp } from './electron-compat';

function isAppReady(): boolean {
  const app = getElectronApp();
  if (app && typeof app.isReady === 'function') {
    return app.isReady();
  }
  return true; // Outside electron, always ready to log
}

function log(level: string, context: string, message: string, ...args: any[]) {
  if (!isAppReady()) {
    console.log(`[${new Date().toISOString()}] [${level}] [${context}]`, message, ...args);
    return;
  }
  
  if (!logStream) {
    try {
      logStream = fs.createWriteStream(getLogFile(), { flags: 'a' });
    } catch (e) {
      console.error('Failed to create log stream', e);
    }
  }
  
  const timestamp = new Date().toISOString();
  const argsStr = args.length ? ' ' + args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ') : '';
  const logLine = `[${timestamp}] [${level}] [${context}] ${message}${argsStr}\n`;
  
  console.log(`[${timestamp}] [${level}] [${context}]`, message, ...args);
  if (logStream) {
    logStream.write(logLine);
  }
}
