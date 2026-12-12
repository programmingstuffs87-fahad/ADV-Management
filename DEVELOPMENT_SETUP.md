# Advocate Management System (AMS) — Development Setup Guide

This document explains how to run, develop, and test the **Advocate Management System (AMS)** in dual-mode:
1. **Local Browser Development Mode** (`backend/` + `frontend/`) — rapid iteration with hot module replacement (HMR), running entirely in your browser without packaging or launching Electron.
2. **Production Desktop Mode** (`Electron` + `SQLite`) — enterprise offline Windows desktop application built with `electron-builder`.

---

## 1. Architecture Overview

```
Advocate Management System/
│
├── frontend/                     # Standalone React 19 + Vite 8 frontend
│   ├── src/ -> ../src            # Shared source via NTFS junction / direct import
│   ├── package.json              # Frontend scripts & dependencies
│   ├── vite.config.ts            # Vite config with /api proxy to port 3001
│   └── .env                      # VITE_API_URL=http://localhost:3001
│
├── backend/                      # Standalone Node.js + Express 5 API server
│   ├── src/
│   │   ├── server.ts             # Express server entry point & CORS
│   │   ├── routes/               # 22 REST route modules covering all AMS domains
│   │   └── services/             # Direct bindings to AMS database & business logic
│   ├── package.json              # Backend scripts & dependencies
│   ├── tsconfig.json             # Backend TypeScript configuration
│   └── .env                      # PORT=3001, FRONTEND_ORIGIN=http://localhost:5173
│
├── electron/                     # Native Electron desktop shell
│   ├── main/                     # Main process, SQLite engine, IPC handlers
│   └── preload/                  # Secure contextBridge exposing window.api
│
├── shared/                       # Shared contracts & types
│   ├── types/                    # Common API response interfaces & sessions
│   └── schemas/                  # Shared validation schemas
│
└── src/                          # Authoritative React application codebase
    ├── api/                      # Dual-mode API bridge (HTTP in browser, IPC in Electron)
    ├── pages/                    # 20+ feature pages (Clients, Cases, Hearings, Finance, etc.)
    └── components/               # UI components, layout, modals, tables
```

---

## 2. Quick Start (Browser Development Mode)

You can launch both the backend and frontend in separate terminals, or use root-level convenience scripts.

### Option A: Independent Terminals (Recommended for debugging)

#### Terminal 1: Backend Server
```bash
cd backend
npm install
npm run dev
```
- **Port:** `3001`
- **Health Check:** [http://localhost:3001/api/health](http://localhost:3001/api/health)
- **Watcher:** Watches TypeScript files with `tsx watch` for auto-restarts upon change.

#### Terminal 2: Frontend Dev Server
```bash
cd frontend
npm install
npm run dev
```
- **Port:** `5173`
- **Application URL:** [http://localhost:5173](http://localhost:5173)
- **HMR:** Vite Hot Module Replacement updates the UI instantly on code changes.

---

### Option B: Root-Level Commands

From the repository root (`c:\Users\Pc\Downloads\Continue Development` or `ADV Manager`):

```bash
# Terminal 1: Start Backend
npm run dev:backend

# Terminal 2: Start Frontend
npm run dev:frontend
```

---

## 3. Ports & Network Configuration

| Service | Port | Protocol | Default URL | Purpose |
|---|---|---|---|---|
| **Backend API** | `3001` | HTTP / REST | `http://localhost:3001` | Express 5 API serving all AMS business services |
| **Frontend UI** | `5173` | HTTP / HMR | `http://localhost:5173` | Vite dev server with React 19 UI |
| **Vite Proxy** | `5173` | Reverse Proxy | `/api/* -> http://localhost:3001/*` | Transparent proxy preventing CORS friction |

---

## 4. Environment Variables

### Backend (`backend/.env`)
```ini
# Port on which the Express development server listens
PORT=3001

# Allowed frontend origin for CORS protection (no wildcard '*')
FRONTEND_ORIGIN=http://localhost:5173

# Optional custom database path (defaults to AppData lexpro.db if unset)
# DATABASE_PATH=C:/Users/Pc/AppData/Roaming/advocate-management-system/database/lexpro.db

# Optional custom documents directory (defaults to AppData documents if unset)
# DOCUMENTS_PATH=C:/Users/Pc/AppData/Roaming/advocate-management-system/documents
```

### Frontend (`frontend/.env`)
```ini
# Base URL of the backend API
VITE_API_URL=http://localhost:3001
```

---

## 5. Database Configuration & Persistence

The Advocate Management System uses **SQLite 3** (`better-sqlite3`) managed via **Drizzle ORM**.

### Active Database Location
```
C:\Users\Pc\AppData\Roaming\advocate-management-system\database\lexpro.db
```

### Persistence Guarantees
- **Never Reset:** The development backend and Electron production app connect to the **same persistent SQLite database**.
- **WAL Mode Enabled:** SQLite Write-Ahead Logging (`PRAGMA journal_mode = WAL;`) ensures zero database locking between reads and writes.
- **Survivability:** All clients, cases, hearings, tasks, invoices, payments, expenses, and notes persist across:
  - Browser reloads (`F5`)
  - Frontend restarts
  - Backend restarts (`tsx` recompilation)
  - Full computer reboots

### Migrations
Database migrations are located in the `drizzle/` directory. They are automatically applied on startup via Drizzle's migration runner. To generate new migrations after updating `electron/main/db/schema.ts`:
```bash
npm run db:generate
```

---

## 6. Document Storage Configuration

Documents are stored on the local filesystem, never in temporary browser memory.

### Active Storage Location
```
C:\Users\Pc\AppData\Roaming\advocate-management-system\documents\
```

- Each document is hashed (SHA-256) upon upload for integrity verification.
- Version history is maintained in the `documentVersions` table.
- In Browser Mode, document downloads/views are served via authenticated streaming endpoints (`/api/documents/:id/file`).
- In Electron Mode, native OS file dialogs and `shell.openPath` are utilized.

---

## 7. Dual-Mode Client Architecture (`window.api`)

AMS uses a unified bridge so React components never need conditional code for Browser vs. Electron:

```typescript
// src/api/bridge.ts
export function initApiBridge(): void {
  if (typeof window !== 'undefined' && !window.api) {
    // Running in standard web browser -> mount HTTP fetch bridge
    window.api = createHttpApiBridge();
  }
  // Running in Electron -> window.api is already mounted by preload/index.ts
}
```

Every React component calls `window.api.clients.list()`, `window.api.cases.create()`, etc.
- In **Browser Mode**: The call translates to an HTTP request (`GET /api/clients`, `POST /api/cases`).
- In **Electron Mode**: The call translates to an IPC invocation (`ipcRenderer.invoke('clients:list')`).

---

## 8. Development Mode vs. Production Electron

| Feature | Browser Dev Mode | Production Electron Desktop |
|---|---|---|
| **Runtime** | Chrome / Edge / Firefox | Electron Shell (Chromium + Node.js) |
| **API Transport** | HTTP REST (`fetch` via Express) | Electron IPC (`ipcRenderer` / `ipcMain`) |
| **Hot Reload** | Yes (Vite HMR < 50ms) | No (Requires re-bundling) |
| **Packaging Needed** | No packaging required | Packaged via `electron-builder` into NSIS `.exe` |
| **Database** | Real SQLite (`lexpro.db`) | Real SQLite (`lexpro.db`) |
| **Documents** | Real Filesystem (`%APPDATA%/documents`) | Real Filesystem (`%APPDATA%/documents`) |
| **File Dialogs** | Standard Web File Input / Downloads | Native Windows Open/Save Dialogs |
| **Deep Links** | `window.open('https://wa.me/...')` | `shell.openExternal('https://wa.me/...')` |
| **Offline Capability** | Yes (localhost) | 100% Fully Offline Desktop App |

---

## 9. Stopping Services

To stop running development servers:
- In PowerShell/CMD: Press `Ctrl + C` and confirm `Y`.
- To inspect or kill background Node processes:
```powershell
# Check for active processes listening on port 3001 or 5173
Get-NetTCPConnection -LocalPort 3001, 5173 -ErrorAction SilentlyContinue | Select-Object LocalPort, OwningProcess

# Stop process by PID if needed
Stop-Process -Id <PID> -Force
```

---

## 10. Troubleshooting

### Issue: "Port 3001 is already in use"
**Solution:** Another instance of the backend is running.
```powershell
Get-Process -Name node | Stop-Process -Force
```

### Issue: "Network request failed" in browser console
**Solution:** Verify the backend server is running:
```powershell
Invoke-RestMethod -Uri 'http://localhost:3001/api/health'
```
Should return: `{"status":"ok","database":"connected","environment":"development"}`.

### Issue: "CORS error when calling API"
**Solution:** Ensure `backend/.env` has `FRONTEND_ORIGIN=http://localhost:5173` matching your browser's frontend URL.

### Issue: Safe Development Database Inspection
To inspect the SQLite database safely without modifying or locking it:
```powershell
# View database table count
npx tsx scripts/verify-development-architecture.ts
```

---

## 11. Production Packaging (When Ready for Distribution)

When you are ready to produce the production Windows desktop installer:
```bash
# Build desktop preload bundle and compile React
npm run build

# Package into standalone Windows installer (.exe)
npm run dist
```
The resulting installer will be generated in `release/Advocate Management System Setup 1.0.0.exe`.
