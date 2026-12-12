import { Router } from 'express';
import { db } from '../database/index.js';
import { roles } from '../../../electron/main/db/schema.js';

export const healthRouter = Router();

healthRouter.get('/', (req, res) => {
  let dbStatus = 'connected';
  let dbError: string | undefined;

  try {
    db.select({ id: roles.id }).from(roles).limit(1).all();
  } catch (err: any) {
    dbStatus = 'disconnected';
    dbError = err.message;
  }

  res.json({
    status: dbStatus === 'connected' ? 'ok' : 'degraded',
    database: dbStatus,
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    ...(dbError ? { error: dbError } : {})
  });
});


