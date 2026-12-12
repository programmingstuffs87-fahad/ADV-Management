# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e.test.ts >> End-to-End System Verification
- Location: e2e.test.ts:3:1

# Error details

```
Error: electron.launch: Electron failed to install correctly. Please delete `node_modules/electron` and run "npx install-electron --no" manually.
```

# Test source

```ts
  1   | import { _electron as electron, test, expect } from '@playwright/test';
  2   | 
  3   | test('End-to-End System Verification', async () => {
  4   |   console.log('Starting Electron app...');
> 5   |   const electronApp = await electron.launch({
      |                       ^ Error: electron.launch: Electron failed to install correctly. Please delete `node_modules/electron` and run "npx install-electron --no" manually.
  6   |     args: ['dist-electron/main/index.js'],
  7   |     env: { ...process.env, NODE_ENV: 'development' }
  8   |   });
  9   | 
  10  |   const window = await electronApp.firstWindow();
  11  |   
  12  |   // Wait for React / IPC to be ready
  13  |   await window.waitForFunction(() => (window as any).api !== undefined);
  14  |   console.log('IPC window.api is injected and available.');
  15  | 
  16  |   // 1. Test Setup / Authentication
  17  |   const needsSetup = await window.evaluate(() => (window as any).api.auth.checkSetupRequired());
  18  |   console.log('Setup Required:', needsSetup);
  19  | 
  20  |   if (needsSetup) {
  21  |     console.log('Performing Admin Setup...');
  22  |     const setupRes = await window.evaluate(() => (window as any).api.auth.setupAdmin({
  23  |       name: 'Admin User',
  24  |       username: 'admin',
  25  |       password: 'Password123!'
  26  |     }));
  27  |     expect(setupRes.success).toBe(true);
  28  |   }
  29  | 
  30  |   // Login
  31  |   console.log('Testing Login...');
  32  |   const loginRes = await window.evaluate(() => (window as any).api.auth.login('admin', 'Password123!'));
  33  |   expect(loginRes.success).toBe(true);
  34  |   console.log('Login successful. Session:', loginRes.data);
  35  | 
  36  |   // 2. Test Team Creation (RBAC)
  37  |   console.log('Testing Team / Staff Creation...');
  38  |   const rolesRes = await window.evaluate(() => (window as any).api.team.listRoles());
  39  |   expect(rolesRes.success).toBe(true);
  40  |   const advocateRole = rolesRes.data.find((r: any) => r.name === 'advocate') || rolesRes.data[1];
  41  |   
  42  |   const staffCreateRes = await window.evaluate((roleId) => (window as any).api.team.create({
  43  |     name: 'Test Advocate',
  44  |     username: 'advocate1',
  45  |     password: 'Password123!',
  46  |     roleId: roleId
  47  |   }), advocateRole.id);
  48  |   expect(staffCreateRes.success).toBe(true);
  49  |   const staffId = staffCreateRes.data.id;
  50  | 
  51  |   // 3. Test Client CRUD
  52  |   console.log('Testing Client CRUD...');
  53  |   const clientRes = await window.evaluate(() => (window as any).api.clients.create({
  54  |     name: 'John Doe',
  55  |     type: 'individual',
  56  |     phone: '1234567890',
  57  |     email: 'john@example.com',
  58  |     cnic: '12345-1234567-1',
  59  |     address: '123 Test St',
  60  |     city: 'Peshawar',
  61  |     notes: 'Test client',
  62  |     status: 'active'
  63  |   }));
  64  |   expect(clientRes.success).toBe(true);
  65  |   const clientId = clientRes.data.id;
  66  |   
  67  |   const clientsList = await window.evaluate(() => (window as any).api.clients.list());
  68  |   expect(clientsList.success).toBe(true);
  69  |   expect(clientsList.data.length).toBeGreaterThan(0);
  70  | 
  71  |   // 4. Test Case CRUD
  72  |   console.log('Testing Case CRUD...');
  73  |   const caseRes = await window.evaluate((cId) => (window as any).api.cases.create({
  74  |     title: 'Test Case vs State',
  75  |     clientId: cId,
  76  |     caseType: 'criminal',
  77  |     court: 'High Court',
  78  |     judge: 'Hon. Smith',
  79  |     opposingParty: 'State',
  80  |     status: 'active',
  81  |     description: 'A test case'
  82  |   }), clientId);
  83  |   expect(caseRes.success).toBe(true);
  84  |   const caseId = caseRes.data.id;
  85  | 
  86  |   // 5. Test Hearings
  87  |   console.log('Testing Hearings...');
  88  |   const hearingRes = await window.evaluate((cId) => (window as any).api.hearings.create({
  89  |     caseId: cId,
  90  |     hearingDate: new Date().toISOString().split('T')[0], // Today
  91  |     hearingTime: '10:00 AM',
  92  |     court: 'High Court',
  93  |     judge: 'Hon. Smith',
  94  |     purpose: 'Arguments',
  95  |     status: 'scheduled'
  96  |   }), caseId);
  97  |   expect(hearingRes.success).toBe(true);
  98  | 
  99  |   // 6. Test Tasks
  100 |   console.log('Testing Tasks...');
  101 |   const taskRes = await window.evaluate(({ cId, clId, sId }) => (window as any).api.tasks.create({
  102 |     title: 'Draft Petition',
  103 |     description: 'Draft the initial petition',
  104 |     assignedUserId: sId,
  105 |     priority: 'high',
```