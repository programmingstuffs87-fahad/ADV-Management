import { reportsRepository } from './reports.repository';
import { authService } from '../auth/service';
import fs from 'fs';
import * as xlsx from 'xlsx';
import crypto from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { db, getUserDataPath } from '../db/index';
import { auditLogs } from '../db/schema';

import { getElectronDialog, getElectronBrowserWindow } from '../electron-compat';

export const reportsService = {
  async getReportData(category: string, reportName: string, filters: any) {
    authService.requireAuth(`reports.view`);
    return reportsRepository.getReportData(category, reportName, filters);
  },

  async exportReport(category: string, reportName: string, format: string, filters: any, customDestination?: string) {
    const userId = authService.requireAuth(`reports.view`);
    const data = await this.getReportData(category, reportName, filters);

    let defaultExt = 'csv';
    if (format === 'xlsx') defaultExt = 'xlsx';
    if (format === 'pdf') defaultExt = 'pdf';

    let filePath = customDestination;
    if (!filePath) {
      const dialog = getElectronDialog();
      if (dialog) {
        const { canceled, filePath: p } = await dialog.showSaveDialog({
          title: 'Export Report',
          defaultPath: `report-${category}-${Date.now()}.${defaultExt}`,
          filters: [{ name: format.toUpperCase(), extensions: [defaultExt] }]
        });
        if (canceled || !p) return null;
        filePath = p;
      } else {
        const reportsDir = path.join(getUserDataPath(), 'reports');
        if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });
        filePath = path.join(reportsDir, `report-${category}-${Date.now()}.${defaultExt}`);
      }
    }

    if (!filePath) return null;

    if (format === 'csv') {
      const csv = this.generateCSV(data);
      fs.writeFileSync(filePath, csv, 'utf-8');
    } else if (format === 'xlsx') {
      const sanitizedData = data.map(record => {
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
      const ws = xlsx.utils.json_to_sheet(sanitizedData);
      const wb = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(wb, ws, 'Report');
      xlsx.writeFile(wb, filePath);
    } else if (format === 'pdf') {
      await this.generatePDF(data, reportName, filePath);
    }

    db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      userId,
      action: 'export_report',
      entityType: 'report',
      entityId: category,
      timestamp: new Date().toISOString(),
      metadata: JSON.stringify({ format, reportName, filters })
    }).run();

    return filePath;
  },

  generateCSV(data: any[]) {
    if (!data || data.length === 0) return '';
    
    // Prevent CSV Formula Injection
    data = data.map(record => {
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

    const keys = Object.keys(data[0]);
    const header = keys.join(',');
    const rows = data.map(row => 
      keys.map(k => `"${String(row[k] || '').replace(/"/g, '""')}"`).join(',')
    );
    return [header, ...rows].join('\n');
  },

  async generatePDF(data: any[], reportName: string, filePath: string) {
    let html = `<html><head><title>${reportName}</title><style>table { width: 100%; border-collapse: collapse; } th, td { border: 1px solid #000; padding: 4px; }</style></head><body><h1>${reportName}</h1>`;
    if (data.length > 0) {
      const keys = Object.keys(data[0]);
      html += `<table><thead><tr>${keys.map(k => `<th>${k}</th>`).join('')}</tr></thead><tbody>`;
      data.forEach(row => {
        html += `<tr>${keys.map(k => `<td>${row[k] || ''}</td>`).join('')}</tr>`;
      });
      html += `</tbody></table>`;
    }
    html += `</body></html>`;

    const BrowserWindow = getElectronBrowserWindow();
    if (BrowserWindow) {
      const win = new BrowserWindow({ show: false });
      await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
      const pdf = await win.webContents.printToPDF({});
      fs.writeFileSync(filePath, pdf);
      win.destroy();
    } else {
      fs.writeFileSync(filePath, html, 'utf-8');
    }
  }
};
