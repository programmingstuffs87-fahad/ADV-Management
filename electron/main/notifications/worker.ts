import { notificationEngine } from './notification.engine';

let workerInterval: NodeJS.Timeout | null = null;

export function startWorker() {
  if (workerInterval) {
    return;
  }
  
  // Run once immediately
  notificationEngine.processRules().catch(err => {
    console.error('Notification worker initial run error:', err);
  });
  
  // Resilient interval, every 1 minute
  workerInterval = setInterval(async () => {
    try {
      await notificationEngine.processRules();
    } catch (error) {
      console.error('Notification worker error:', error);
    }
  }, 1 * 60 * 1000);
}

export function stopWorker() {
  if (workerInterval) {
    clearInterval(workerInterval);
    workerInterval = null;
  }
}
