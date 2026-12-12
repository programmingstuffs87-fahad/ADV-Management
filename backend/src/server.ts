import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initDB } from './database/index.js';
import { apiRouter } from './routes/index.js';
import { authService, authStorage } from './services/index.js';

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

// Initialize the real SQLite database and apply migrations
try {
  initDB();
  console.log('[Backend] Real SQLite database initialized and connected.');
} catch (err) {
  console.error('[Backend] Failed to initialize SQLite database:', err);
}

// Start notification worker
import { startWorker } from '../../electron/main/notifications/worker.js';
// startWorker();

// Development CORS configuration
const allowedOrigins = [
  FRONTEND_ORIGIN,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174'
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true); // Allow dev origins
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Body parsers
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (!req.path.includes('/health')) {
      console.log(`[HTTP] ${req.method} ${req.path} -> ${res.statusCode} (${duration}ms)`);
    }
  });
  next();
});

// Attach session context from Authorization header or X-Session-Token
app.use((req, res, next) => {
  const authHeader = req.headers.authorization;
  let token = '';
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else if (req.headers['x-session-token']) {
    token = String(req.headers['x-session-token']).trim();
  }

  const session = token ? authService.getSessionByToken(token) : null;
  authStorage.run({ token: token || undefined, session }, () => {
    next();
  });
});

// Mount the API Router
app.use('/api', apiRouter);

// Root health check / info
app.get('/', (req, res) => {
  res.json({
    name: 'Advocate Management System API',
    status: 'running',
    version: '2.0.0',
    health: '/api/health',
    environment: process.env.NODE_ENV || 'development'
  });
});

// Centralized error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(`[Backend Error] ${req.method} ${req.originalUrl}:`, err);
  let status = err.status || 500;
  if (err.message && err.message.includes('Forbidden')) status = 403;
  if (err.message && (err.message.includes('Unauthorized') || err.message.includes('Invalid credentials'))) status = 401;
  
  let safeMessage = err.message || 'An unexpected server error occurred';
  if (safeMessage.includes('SQLITE_') || safeMessage.includes('sqlite3')) {
    safeMessage = 'A database error occurred.';
  }
  
  res.status(status).json({
    success: false,
    error: safeMessage
  });
});

export const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n======================================================`);
  console.log(`  AMS BACKEND SERVER RUNNING`);
  console.log(`  URL: http://localhost:${PORT}`);
  console.log(`  Health Check: http://localhost:${PORT}/api/health`);
  console.log(`  Allowed Frontend: ${FRONTEND_ORIGIN}`);
  console.log(`======================================================\n`);
});

export default app;

