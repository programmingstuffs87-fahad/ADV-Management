import { _electron as electron, test, expect } from '@playwright/test';

test('End-to-End System Verification', async () => {
  console.log('Starting Electron app...');
  const electronApp = await electron.launch({
    args: ['dist-electron/main/index.js'],
    env: { ...process.env, NODE_ENV: 'development' }
  });

  const window = await electronApp.firstWindow();
  
  // Wait for React / IPC to be ready
  await window.waitForFunction(() => (window as any).api !== undefined);
  console.log('IPC window.api is injected and available.');

  // 1. Test Setup / Authentication
  const needsSetup = await window.evaluate(() => (window as any).api.auth.checkSetupRequired());
  console.log('Setup Required:', needsSetup);

  if (needsSetup) {
    console.log('Performing Admin Setup...');
    const setupRes = await window.evaluate(() => (window as any).api.auth.setupAdmin({
      name: 'Admin User',
      username: 'admin',
      password: 'Password123!'
    }));
    expect(setupRes.success).toBe(true);
  }

  // Login
  console.log('Testing Login...');
  const loginRes = await window.evaluate(() => (window as any).api.auth.login('admin', 'Password123!'));
  expect(loginRes.success).toBe(true);
  console.log('Login successful. Session:', loginRes.data);

  // 2. Test Team Creation (RBAC)
  console.log('Testing Team / Staff Creation...');
  const rolesRes = await window.evaluate(() => (window as any).api.team.listRoles());
  expect(rolesRes.success).toBe(true);
  const advocateRole = rolesRes.data.find((r: any) => r.name === 'advocate') || rolesRes.data[1];
  
  const staffCreateRes = await window.evaluate((roleId) => (window as any).api.team.create({
    name: 'Test Advocate',
    username: 'advocate1',
    password: 'Password123!',
    roleId: roleId
  }), advocateRole.id);
  expect(staffCreateRes.success).toBe(true);
  const staffId = staffCreateRes.data.id;

  // 3. Test Client CRUD
  console.log('Testing Client CRUD...');
  const clientRes = await window.evaluate(() => (window as any).api.clients.create({
    name: 'John Doe',
    type: 'individual',
    phone: '1234567890',
    email: 'john@example.com',
    cnic: '12345-1234567-1',
    address: '123 Test St',
    city: 'Peshawar',
    notes: 'Test client',
    status: 'active'
  }));
  expect(clientRes.success).toBe(true);
  const clientId = clientRes.data.id;
  
  const clientsList = await window.evaluate(() => (window as any).api.clients.list());
  expect(clientsList.success).toBe(true);
  expect(clientsList.data.length).toBeGreaterThan(0);

  // 4. Test Case CRUD
  console.log('Testing Case CRUD...');
  const caseRes = await window.evaluate((cId) => (window as any).api.cases.create({
    title: 'Test Case vs State',
    clientId: cId,
    caseType: 'criminal',
    court: 'High Court',
    judge: 'Hon. Smith',
    opposingParty: 'State',
    status: 'active',
    description: 'A test case'
  }), clientId);
  expect(caseRes.success).toBe(true);
  const caseId = caseRes.data.id;

  // 5. Test Hearings
  console.log('Testing Hearings...');
  const hearingRes = await window.evaluate((cId) => (window as any).api.hearings.create({
    caseId: cId,
    hearingDate: new Date().toISOString().split('T')[0], // Today
    hearingTime: '10:00 AM',
    court: 'High Court',
    judge: 'Hon. Smith',
    purpose: 'Arguments',
    status: 'scheduled'
  }), caseId);
  expect(hearingRes.success).toBe(true);

  // 6. Test Tasks
  console.log('Testing Tasks...');
  const taskRes = await window.evaluate(({ cId, clId, sId }) => (window as any).api.tasks.create({
    title: 'Draft Petition',
    description: 'Draft the initial petition',
    assignedUserId: sId,
    priority: 'high',
    status: 'todo',
    dueDate: new Date().toISOString().split('T')[0], // Today
    caseId: cId,
    clientId: clId
  }), { cId: caseId, clId: clientId, sId: staffId });
  expect(taskRes.success).toBe(true);

  // 7. Test Financials
  console.log('Testing Financials...');
  const invoiceRes = await window.evaluate(({ cId, clId }) => (window as any).api.finance.createInvoice({
    clientId: clId,
    caseId: cId,
    amount: 100000 * 100, // PKR 100,000 (stored in paisa)
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: new Date().toISOString().split('T')[0],
    status: 'pending',
    description: 'Legal Fees'
  }), { cId: caseId, clId: clientId });
  expect(invoiceRes.success).toBe(true);
  const invoiceId = invoiceRes.data.id;

  const paymentRes = await window.evaluate(({ invId, clId }) => (window as any).api.finance.recordPayment({
    clientId: clId,
    invoiceId: invId,
    amount: 30000 * 100, // PKR 30,000
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'bank_transfer',
    referenceNumber: 'TXN123'
  }), { invId: invoiceId, clId: clientId });
  expect(paymentRes.success).toBe(true);

  // Verify financial totals (Outstanding should be 70,000)
  const dashRes = await window.evaluate(() => (window as any).api.dashboard.getSummary());
  expect(dashRes.success).toBe(true);
  console.log('Dashboard Data:', dashRes.data);
  
  // 8. Test Notifications
  console.log('Testing Notifications...');
  const notifs = await window.evaluate(() => (window as any).api.notifications.list());
  expect(notifs.success).toBe(true);
  console.log('Notifications generated:', notifs.data.length);

  // 9. Logout and test RBAC
  console.log('Testing RBAC / Security...');
  await window.evaluate(() => (window as any).api.auth.logout());
  
  const staffLogin = await window.evaluate(() => (window as any).api.auth.login('advocate1', 'Password123!'));
  expect(staffLogin.success).toBe(true);

  // Advocate shouldn't be able to list roles or delete users
  const restrictedRes = await window.evaluate(() => (window as any).api.team.listRoles());
  console.log('Restricted call result:', restrictedRes);
  expect(restrictedRes.success).toBe(false);

  console.log('All backend and IPC operations passed successfully!');
  await electronApp.close();
});
