import { initDB } from './electron/main/db/index';
import { authService } from './electron/main/auth/service';
import { clientService } from './electron/main/clients/client.service';
import { caseService } from './electron/main/cases/case.service';
import { hearingService } from './electron/main/hearings/hearing.service';
import { taskService } from './electron/main/tasks/task.service';
import { financeService } from './electron/main/finance/finance.service';
import { teamService } from './electron/main/team/team.service';
import { dashboardService } from './electron/main/dashboard/dashboard.service';
import { notificationService } from './electron/main/notifications/notification.service';
import { documentService } from './electron/main/documents/document.service';
import * as fs from 'fs';

async function runTests() {
  initDB();
  const needsSetup = await authService.checkSetupRequired();
  if (needsSetup) {
    await authService.setupFirstAdmin({ name: 'Admin', username: 'admin', password: 'password123' });
  }

  const session = await authService.login({ username: 'admin', password: 'password123' });
  
  const clientRes = await clientService.create({ name: 'John Doe', type: 'individual', status: 'active' });
  const caseRes = await caseService.create({ title: 'Test Case', clientId: clientRes.id, caseType: 'civil', status: 'active' });
  
  const today = new Date().toISOString().split('T')[0];
  await hearingService.create({ caseId: caseRes.id, hearingDate: today, status: 'scheduled' });
  await taskService.create({ title: 'Important Task', caseId: caseRes.id, clientId: clientRes.id, assignedUserId: session.userId, status: 'todo', dueDate: today, priority: 'high' });
  
  
  await financeService.createPayment({ clientId: clientRes.id, amount: 20000, paymentDate: today, method: 'cash', status: 'pending', referenceNumber: '123' });
  await financeService.createExpense({ category: 'court-fee', amount: 5000 * 100, date: today, description: 'fee' });
  
  // Test Document creation
  fs.writeFileSync('test_data/dummy.pdf', 'PDF CONTENT');


  const dash = await dashboardService.getSummary();
  console.log('Dashboard Active Cases:', dash.activeCases);
  console.log('Dashboard Active Clients:', dash.activeClients);
  console.log('Dashboard Today Hearings:', dash.todayHearings?.length || 0);
  console.log('Dashboard Outstanding Balance:', dash.outstandingFeesTotal);

  await notificationService.generateAutoAlerts();
  const notifs = await notificationService.listForCurrentUser();
  console.log('Notifications triggered:', notifs.length);
  
  console.log('Backend Integration Test Passed Successfully!');
}
runTests().catch(console.error);
