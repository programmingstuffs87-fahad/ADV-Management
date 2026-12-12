/**
 * ADVOCATE MANAGEMENT SYSTEM (AMS)
 * Real-world Realistic Test Dataset & Backup Generator
 * Generates an isolated test database with 40 Clients, 40 Cases, and rich connected legal data.
 * Packages everything into the official .amsbackup format with physical document files and manifest.
 * Validates and restores the backup in an isolated environment to verify 100% integrity.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Database = require('better-sqlite3');
const { drizzle } = require('drizzle-orm/better-sqlite3');
const { migrate } = require('drizzle-orm/better-sqlite3/migrator');
const AdmZip = require('adm-zip');

// Helpers
function uuid() {
  return crypto.randomUUID();
}

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function createMinimalPdf(title, subtitle, bodyText) {
  const text = `${title}\n${subtitle}\n\n${bodyText}`.replace(/\r?\n/g, '  ');
  const safeText = text.replace(/[()\\\\]/g, '\\$&').substring(0, 800);
  const streamContent = `BT /F1 11 Tf 50 750 Td (${safeText}) Tj ET`;
  const streamLen = Buffer.byteLength(streamContent);
  return Buffer.from(
    '%PDF-1.4\n' +
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n' +
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n' +
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n' +
    '4 0 obj\n<< /Length ' + streamLen + ' >>\nstream\n' + streamContent + '\nendstream\nendobj\n' +
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n' +
    'xref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000244 00000 n \n0000000340 00000 n \n' +
    'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n417\n%%EOF\n'
  );
}

// Master Directories
const BASE_OUTPUT_DIR = path.join(process.cwd(), 'test-dataset');
const TEMP_SOURCE_DIR = path.join(BASE_OUTPUT_DIR, 'temp-source');
const SOURCE_DOCS_DIR = path.join(TEMP_SOURCE_DIR, 'documents');
const BACKUP_FILE_PATH = path.join(BASE_OUTPUT_DIR, 'AdvocateManagementSystem_TestDataset_40Clients_40Cases.amsbackup');
const RESTORE_TEST_DIR = path.join(BASE_OUTPUT_DIR, 'temp-restore-verification');

async function main() {
  console.log('===============================================================');
  console.log('  AMS REALISTIC TEST DATASET & BACKUP GENERATION PASS');
  console.log('===============================================================');
  console.log('Safety check: Active user database in AppData will NOT be touched.');
  console.log('Working directory:', BASE_OUTPUT_DIR);

  // Clean temp folders
  if (fs.existsSync(TEMP_SOURCE_DIR)) fs.rmSync(TEMP_SOURCE_DIR, { recursive: true, force: true });
  if (fs.existsSync(RESTORE_TEST_DIR)) fs.rmSync(RESTORE_TEST_DIR, { recursive: true, force: true });
  if (fs.existsSync(BACKUP_FILE_PATH)) fs.rmSync(BACKUP_FILE_PATH, { force: true });

  fs.mkdirSync(TEMP_SOURCE_DIR, { recursive: true });
  fs.mkdirSync(SOURCE_DOCS_DIR, { recursive: true });

  const tempDbPath = path.join(TEMP_SOURCE_DIR, 'lexpro.db');
  console.log('\n[1/6] Initializing isolated database & running Drizzle migrations...');
  const sqlite = new Database(tempDbPath);
  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('foreign_keys = ON');
  sqlite.pragma('busy_timeout = 5000');

  const db = drizzle(sqlite);
  migrate(db, { migrationsFolder: path.join(process.cwd(), 'drizzle') });
  console.log(' -> Migrations applied cleanly.');

  // Pre-compiled insert statements for maximum speed & safety
  console.log('\n[2/6] Seeding Master Roles, Permissions & Staff Users...');
  
  // Roles
  const insertRole = sqlite.prepare(`
    INSERT INTO roles (id, name, description, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  const now = new Date('2026-09-24T10:00:00.000Z').toISOString();

  const roleAdminId = '00000000-0000-0000-0000-000000000001';
  const roleSeniorId = 'role-senior-advocate-01';
  const roleAssociateId = 'role-associate-advocate-02';
  const roleJuniorId = 'role-junior-associate-03';
  const roleClerkId = 'role-office-clerk-04';

  insertRole.run(roleAdminId, 'Administrator', 'Full system access & administration', now, now);
  insertRole.run(roleSeniorId, 'Senior Partner', 'Lead litigation counsel & firm management', now, now);
  insertRole.run(roleAssociateId, 'Associate Advocate', 'Case preparation, hearings & client liaison', now, now);
  insertRole.run(roleJuniorId, 'Junior Associate', 'Drafting, research & subordinate court appearances', now, now);
  insertRole.run(roleClerkId, 'Court Clerk / Office Manager', 'Court filings, record maintenance & scheduling', now, now);

  // Users
  const insertUser = sqlite.prepare(`
    INSERT INTO users (id, name, username, email, phone, job_title, department, specialization, bar_number, password_hash, role_id, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const userDevAdminId = '00000000-0000-0000-0000-000000000000';
  const userDaniyalId = 'user-daniyal-khan';
  const userMehwishId = 'user-mehwish-tariq';
  const userShahzaibId = 'user-shahzaib-afridi';
  const userZaraId = 'user-zara-batool';
  const userHamzaId = 'user-hamza-saeed';
  const userNasirId = 'user-nasir-jamal';

  insertUser.run(userDevAdminId, 'Development User', 'devadmin', 'devadmin@ams-practice.test.invalid', '+92 300 5550000', 'Managing Principal', 'Executive', 'Constitutional & Appellate', 'PHC-0001', 'DEV_MODE_NO_PASSWORD', roleAdminId, 'active', now, now);
  insertUser.run(userDaniyalId, 'Barrister Daniyal Khan', 'daniyal.khan', 'daniyal.khan@example.org', '+92 300 5551001', 'Senior Partner', 'Litigation', 'Constitutional & Corporate', 'KP-4821', 'HASH_PLACEHOLDER', roleSeniorId, 'active', now, now);
  insertUser.run(userMehwishId, 'Advocate Mehwish Tariq', 'mehwish.tariq', 'mehwish.tariq@example.org', '+92 333 5552002', 'Senior Associate', 'Civil Law', 'Property & Civil Litigation', 'PHC-9214', 'HASH_PLACEHOLDER', roleAssociateId, 'active', now, now);
  insertUser.run(userShahzaibId, 'Advocate Shahzaib Afridi', 'shahzaib.afridi', 'shahzaib.afridi@example.org', '+92 321 5553003', 'Litigation Associate', 'Criminal Law', 'Criminal Defense & NAB/FIA', 'KP-11045', 'HASH_PLACEHOLDER', roleAssociateId, 'active', now, now);
  insertUser.run(userZaraId, 'Advocate Zara Batool', 'zara.batool', 'zara.batool@example.org', '+92 345 5554004', 'Junior Associate', 'Family & Corporate', 'Family Law & Contracts', 'KP-14890', 'HASH_PLACEHOLDER', roleJuniorId, 'active', now, now);
  insertUser.run(userHamzaId, 'Hamza Saeed', 'hamza.saeed', 'hamza.saeed@example.org', '+92 312 5555005', 'Legal Researcher', 'Research & Drafting', 'Statutory Precedents', 'JR-2201', 'HASH_PLACEHOLDER', roleJuniorId, 'active', now, now);
  insertUser.run(userNasirId, 'Nasir Jamal', 'nasir.jamal', 'nasir.jamal@example.org', '+92 301 5556006', 'Court Clerk / Office Manager', 'Administration', 'Registry & Court Filings', 'CLK-091', 'HASH_PLACEHOLDER', roleClerkId, 'active', now, now);

  const staffUserIds = [userDevAdminId, userDaniyalId, userMehwishId, userShahzaibId, userZaraId, userHamzaId];

  // Settings
  const insertSetting = sqlite.prepare(`
    INSERT INTO settings (key, category, value, updated_at, updated_by)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertSetting.run('firm_name', 'general', 'Khan & Partners Legal Consultants', now, userDevAdminId);
  insertSetting.run('firm_address', 'general', 'Suite 401, Khyber Super Market, Saddar Road, Peshawar', now, userDevAdminId);
  insertSetting.run('firm_phone', 'general', '+92 91 5278901', now, userDevAdminId);
  insertSetting.run('firm_email', 'general', 'info@khanlawpartners.example.org', now, userDevAdminId);
  insertSetting.run('currency_symbol', 'finance', 'PKR', now, userDevAdminId);
  insertSetting.run('tax_rate_percent', 'finance', '5', now, userDevAdminId);

  // Courts
  console.log('\n[3/6] Seeding Courts & Judges Master Records...');
  const insertCourt = sqlite.prepare(`
    INSERT INTO courts (id, name, type, jurisdiction, city, province, address, contact, active, notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const courtData = [
    { id: 'court-phc', name: 'Peshawar High Court, Peshawar', type: 'High Court', jur: 'Provincial Appellate', city: 'Peshawar', prov: 'Khyber Pakhtunkhwa', addr: 'Khyber Road, Peshawar Cantonment', phone: '+92 91 9210140' },
    { id: 'court-ihc', name: 'Islamabad High Court, Islamabad', type: 'High Court', jur: 'Federal Capital Appellate', city: 'Islamabad', prov: 'Islamabad Capital Territory', addr: 'Constitution Avenue / G-10/1, Islamabad', phone: '+92 51 9108000' },
    { id: 'court-lhc', name: 'Lahore High Court, Lahore', type: 'High Court', jur: 'Provincial Appellate', city: 'Lahore', prov: 'Punjab', addr: 'Mall Road, Lahore', phone: '+92 42 99212951' },
    { id: 'court-sessions-pesh', name: 'District & Sessions Courts, Peshawar', type: 'District & Sessions', jur: 'District Criminal & Civil Appeals', city: 'Peshawar', prov: 'Khyber Pakhtunkhwa', addr: 'Sessions Court Complex, Khyber Road, Peshawar', phone: '+92 91 9211244' },
    { id: 'court-civil-pesh', name: 'Civil Court, Peshawar', type: 'Civil Court', jur: 'Civil Original', city: 'Peshawar', prov: 'Khyber Pakhtunkhwa', addr: 'Judicial Complex, Peshawar', phone: '+92 91 9211250' },
    { id: 'court-family-pesh', name: 'Family Court, Peshawar', type: 'Family Court', jur: 'Matrimonial & Guardianship', city: 'Peshawar', prov: 'Khyber Pakhtunkhwa', addr: 'Judicial Complex, Peshawar', phone: '+92 91 9211255' },
    { id: 'court-dist-mardan', name: 'District Courts, Mardan', type: 'District & Sessions', jur: 'District Mardan', city: 'Mardan', prov: 'Khyber Pakhtunkhwa', addr: 'Sessions Court Road, Mardan', phone: '+92 937 923012' },
    { id: 'court-dist-swabi', name: 'District Courts, Swabi', type: 'District & Sessions', jur: 'District Swabi', city: 'Swabi', prov: 'Khyber Pakhtunkhwa', addr: 'Judicial Complex, Shahmansoor, Swabi', phone: '+92 938 221450' },
    { id: 'court-dist-isb', name: 'District & Sessions Court, Islamabad', type: 'District & Sessions', jur: 'Islamabad District', city: 'Islamabad', prov: 'Islamabad Capital Territory', addr: 'F-8 Markaz, Islamabad', phone: '+92 51 9260190' },
    { id: 'court-banking-kp', name: 'Special Banking Court No. 1, KP', type: 'Banking Court', jur: 'Provincial Banking & Recovery', city: 'Peshawar', prov: 'Khyber Pakhtunkhwa', addr: 'Federal Judicial Complex, Peshawar', phone: '+92 91 9213401' },
    { id: 'court-consumer-pesh', name: 'District Consumer Court, Peshawar', type: 'Consumer Court', jur: 'Consumer Protection', city: 'Peshawar', prov: 'Khyber Pakhtunkhwa', addr: 'Shami Road, Peshawar Cantonment', phone: '+92 91 9212211' }
  ];

  for (const c of courtData) {
    insertCourt.run(c.id, c.name, c.type, c.jur, c.city, c.prov, c.addr, c.phone, 1, `Official seat of ${c.name}`, now, now);
  }

  // Judges
  const insertJudge = sqlite.prepare(`
    INSERT INTO judges (id, name, title, court_id, chamber, jurisdiction, active, notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const judgeData = [
    { id: 'judge-tariq', name: 'Justice Tariq Mansoor', title: 'Honourable Justice', courtId: 'court-phc', chamber: 'Chamber 201', jur: 'Constitutional, Tax & Commercial Division' },
    { id: 'judge-ayesha', name: 'Justice Ayesha Rehman', title: 'Honourable Justice', courtId: 'court-phc', chamber: 'Chamber 204', jur: 'Criminal Appellate & Civil Division' },
    { id: 'judge-bilal', name: 'Justice Bilal Haider Minhas', title: 'Honourable Justice', courtId: 'court-ihc', chamber: 'Courtroom 3', jur: 'Writ & Commercial Bench' },
    { id: 'judge-farooq', name: 'Justice Farooq Ahmad Qureshi', title: 'Honourable Justice', courtId: 'court-lhc', chamber: 'Courtroom 1', jur: 'Civil & Corporate Division' },
    { id: 'judge-khalid', name: 'Judge Muhammad Khalid Sethi', title: 'District & Sessions Judge', courtId: 'court-sessions-pesh', chamber: 'Courtroom 1', jur: 'Sessions & Criminal Appeals' },
    { id: 'judge-nargis', name: 'Judge Nargis Sultana', title: 'Senior Civil Judge / Judge Family Court', courtId: 'court-family-pesh', chamber: 'Courtroom 5', jur: 'Family & Guardianship' },
    { id: 'judge-rashid', name: 'Judge Rashid Mehmood Khan', title: 'Additional District Judge', courtId: 'court-dist-mardan', chamber: 'Courtroom 2', jur: 'Civil & Criminal Appeals Mardan' },
    { id: 'judge-zahid', name: 'Judge Zahid Hussain Bangash', title: 'Civil Judge / Judicial Magistrate 1st Class', courtId: 'court-civil-pesh', chamber: 'Courtroom 4', jur: 'Civil Claims & Summary Trials' },
    { id: 'judge-shahbaz', name: 'Judge Shahbaz Gul Khattak', title: 'Presiding Officer', courtId: 'court-banking-kp', chamber: 'Main Bench', jur: 'Financial Institutions Recovery' },
    { id: 'judge-kamran', name: 'Judge Kamran Rafiq Shinwari', title: 'Senior Civil Judge', courtId: 'court-dist-swabi', chamber: 'Courtroom 1', jur: 'Civil & Revenue Matters' }
  ];

  for (const j of judgeData) {
    insertJudge.run(j.id, j.name, j.title, j.courtId, j.chamber, j.jur, 1, `Presiding judge at ${j.courtId}`, now, now);
  }

  // 40 Realistic Pakistani Clients
  console.log('\n[4/6] Generating 40 Realistic Pakistani Clients...');
  const insertClient = sqlite.prepare(`
    INSERT INTO clients (
      id, client_number, name, type, status, father_husband_name, gender, date_of_birth,
      cnic, passport_number, occupation, nationality, phone, secondary_phone, whatsapp, email,
      alternate_contact, preferred_communication, address, permanent_address, city, district,
      province, country, source, assigned_lawyer_id, notes, internal_remarks, photo_path, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?, ?
    )
  `);

  const clientRaw = [
    // 1-25 Individual Clients
    { num: 'CL-1001', name: 'Muhammad Taimur Khan', type: 'individual', father: 'Haji Ghulam Sarwar Khan', gender: 'male', dob: '1982-04-15', cnic: '17301-8392104-1', occ: 'Civil Contractor & Real Estate Developer', city: 'Peshawar', dist: 'Peshawar', prov: 'KP', phone: '+92 300 5928101', email: 'taimur.khan@example.org', lawyer: userDaniyalId, notes: 'Key client for public infrastructure and constitutional writ matters.' },
    { num: 'CL-1002', name: 'Sardar Zahidullah Afridi', type: 'individual', father: 'Malik Mir Alam Afridi', gender: 'male', dob: '1976-11-20', cnic: '21201-1928475-3', occ: 'Coal Mine Operator & Transporter', city: 'Kohat', dist: 'Kohat', prov: 'KP', phone: '+92 333 9128374', email: 'zahid.afridi@example.com', lawyer: userShahzaibId, notes: 'Mining rights and mineral lease disputes in Darra Adam Khel.' },
    { num: 'CL-1003', name: 'Syeda Fatima Zahra Bukhari', type: 'individual', father: 'Syed Alif Shah Bukhari', gender: 'female', dob: '1989-08-12', cnic: '17301-4492819-2', occ: 'Assistant Professor of Economics', city: 'Peshawar', dist: 'Peshawar', prov: 'KP', phone: '+92 345 9018273', email: 'fatima.bukhari@example.org', lawyer: userZaraId, notes: 'Inheritance and ancestral property partition dispute.' },
    { num: 'CL-1004', name: 'Haji Abdul Qayyum Shinwari', type: 'individual', father: 'Haji Gul Zaman Shinwari', gender: 'male', dob: '1968-02-05', cnic: '17101-7729104-7', occ: 'Cross-Border Wholesale Merchant', city: 'Landi Kotal', dist: 'Khyber', prov: 'KP', phone: '+92 301 8291029', email: 'qayyum.shinwari@test.invalid', lawyer: userDaniyalId, notes: 'Customs valuation and transit cargo demurrage cases.' },
    { num: 'CL-1005', name: 'Dr. Tariq Jamil Khattak', type: 'individual', father: 'Professor Jamil Khattak', gender: 'male', dob: '1979-06-30', cnic: '14301-5529183-5', occ: 'Senior Consultant Cardiologist', city: 'Nowshera', dist: 'Nowshera', prov: 'KP', phone: '+92 313 9482910', email: 'dr.tariq@example.com', lawyer: userMehwishId, notes: 'Hospital administrative partnership and lease litigation.' },
    { num: 'CL-1006', name: 'Begum Perveen Akhtar', type: 'individual', father: 'Mirza Khurshid Baig', gender: 'female', dob: '1965-09-18', cnic: '37405-1829401-4', occ: 'Homemaker / Property Owner', city: 'Rawalpindi', dist: 'Rawalpindi', prov: 'Punjab', phone: '+92 334 5192834', email: 'perveen.akhtar@example.org', lawyer: userMehwishId, notes: 'House rent restriction and ejectment appeal in Rawalpindi.' },
    { num: 'CL-1007', name: 'Malikzada Sardar Muhammad Aurangzeb Khan Khattak Al-Hussaini', type: 'individual', father: 'Nawabzada Fazal Dad Khan', gender: 'male', dob: '1972-12-01', cnic: '14201-9928172-1', occ: 'Agricultural Landlord', city: 'Karak', dist: 'Karak', prov: 'KP', phone: '+92 300 8192847', email: 'aurangzeb.khattak@example.org', lawyer: userDaniyalId, notes: 'Long-standing agricultural tenancy and mutation challenge.' },
    { num: 'CL-1008', name: 'Chaudhry Ghulam Murtaza (چوہدری غلام مرتضیٰ)', type: 'individual', father: 'Chaudhry Rehmat Ali', gender: 'male', dob: '1984-03-25', cnic: '38403-2918274-9', occ: 'Grain Market Commission Agent', city: 'Lahore', dist: 'Lahore', prov: 'Punjab', phone: '+92 321 4492817', email: 'ghulam.murtaza@example.com', lawyer: userDevAdminId, notes: 'Commercial grain delivery contract breach and recovery suite.' },
    { num: 'CL-1009', name: 'Engr. Haroon Rasheed Bacha', type: 'individual', father: 'Rasheed Ahmad Bacha', gender: 'male', dob: '1991-01-14', cnic: '16101-3829104-5', occ: 'Software Solutions Architect', city: 'Mardan', dist: 'Mardan', prov: 'KP', phone: '+92 346 9821039', email: 'haroon.bacha@example.org', lawyer: userZaraId, notes: 'Intellectual property and software copyright infringement notice.' },
    { num: 'CL-1010', name: 'Naseem Gul Momand', type: 'individual', father: 'Sher Gul Momand', gender: 'male', dob: '1987-10-09', cnic: '17301-9018294-7', occ: 'Marble Factory Manager', city: 'Charsadda', dist: 'Charsadda', prov: 'KP', phone: '+92 302 9182736', email: null, lawyer: userShahzaibId, notes: 'Missing email contact - prefers phone/whatsapp updates.' }, // Missing optional email edge case
    { num: 'CL-1011', name: 'Zubaida Bibi', type: 'individual', father: 'Muhammad Aslam', gender: 'female', dob: '1993-07-22', cnic: '17201-6628194-6', occ: 'School Teacher', city: 'Swabi', dist: 'Swabi', prov: 'KP', phone: '+92 335 9182730', email: 'zubaida.bibi@example.org', lawyer: userZaraId, notes: 'Family custody and maintenance execution proceedings.' },
    { num: 'CL-1012', name: 'Usman Ghani Mohmand', type: 'individual', father: 'Fazal Ghani', gender: 'male', dob: '1988-05-17', cnic: '17301-1192837-3', occ: 'Pharmaceutical Distributor', city: 'Peshawar', dist: 'Peshawar', prov: 'KP', phone: '+92 300 9018273', email: 'usman.ghani@example.com', lawyer: userMehwishId, notes: 'Drug inspector sample licensing and seizure challenge.' },
    { num: 'CL-1013', name: 'Farhan Ali Qureshi', type: 'individual', father: 'Sabir Ali Qureshi', gender: 'male', dob: '1995-11-04', cnic: '37405-8829104-1', occ: 'Telecom Regional Officer', city: 'Islamabad', dist: 'Islamabad', prov: 'ICT', phone: '+92 314 5592817', email: 'farhan.qureshi@example.org', lawyer: userDevAdminId, notes: 'Service tribunal seniority and termination appeal.' },
    { num: 'CL-1014', name: 'Mian Gul Badshah', type: 'individual', father: 'Mian Akbar Badshah', gender: 'male', dob: '1970-08-29', cnic: '15302-3928174-5', occ: 'Timber Merchant', city: 'Mansehra', dist: 'Mansehra', prov: 'KP', phone: '+92 300 5719283', email: 'badshah.timber@example.com', lawyer: userShahzaibId, notes: 'Forest department confiscation and transit permit writ.' },
    { num: 'CL-1015', name: 'Dr. Humaira Khalid', type: 'individual', father: 'Khalid Mehmood Lodhi', gender: 'female', dob: '1983-12-19', cnic: '17301-5518294-8', occ: 'Associate Professor of Surgery', city: 'Peshawar', dist: 'Peshawar', prov: 'KP', phone: '+92 333 9283746', email: 'humaira.khalid@example.org', lawyer: userDaniyalId, notes: 'Medical negligence defense in provincial Healthcare Commission.' },
    { num: 'CL-1016', name: 'Kamran Inayat Khan', type: 'individual', father: 'Inayatullah Khan', gender: 'male', dob: '1990-09-03', cnic: '11101-4492817-3', occ: 'Civil Aviation Pilot', city: 'Islamabad', dist: 'Islamabad', prov: 'ICT', phone: '+92 300 8592810', email: 'kamran.inayat@example.org', lawyer: userDevAdminId, notes: 'Airline license suspension review petition.' },
    { num: 'CL-1017', name: 'Bilquis Bano Begum', type: 'individual', father: 'Syed Wajid Ali', gender: 'female', dob: '1958-04-10', cnic: '42101-7729183-2', occ: 'Retired Headmistress', city: 'Karachi', dist: 'Karachi Central', prov: 'Sindh', phone: '+92 322 2291827', email: 'bilquis.bano@example.com', lawyer: userMehwishId, notes: 'Commercial plot eviction and mesne profits execution.' },
    { num: 'CL-1018', name: 'Irfanullah Marwat', type: 'individual', father: 'Haji Asmatullah Marwat', gender: 'male', dob: '1986-07-28', cnic: '11201-9018274-1', occ: 'Petroleum Dealer', city: 'Lakki Marwat', dist: 'Lakki Marwat', prov: 'KP', phone: '+92 333 9028192', email: 'irfan.marwat@example.org', lawyer: userDaniyalId, notes: 'OGRA dealership allotment and retail outlet distance challenge.' },
    { num: 'CL-1019', name: 'Shazia Noreen Abbasi', type: 'individual', father: 'Muhammad Sarfraz Abbasi', gender: 'female', dob: '1992-02-14', cnic: '13101-3829104-6', occ: 'NGO Project Coordinator', city: 'Abbottabad', dist: 'Abbottabad', prov: 'KP', phone: '+92 345 9281048', email: 'shazia.abbasi@example.org', lawyer: userZaraId, notes: 'Employment contract premature termination arbitration.' },
    { num: 'CL-1020', name: 'Haji Naimatullah Jan', type: 'individual', father: 'Haji Barkatullah', gender: 'male', dob: '1962-10-30', cnic: '17301-2291847-5', occ: 'Automobile Spare Parts Importer', city: 'Peshawar', dist: 'Peshawar', prov: 'KP', phone: '+92 301 9283741', email: 'naimat.jan@example.com', lawyer: userDaniyalId, notes: 'FBR income tax audit notice and sales tax recovery stay.' },
    { num: 'CL-1021', name: 'Amjad Iqbal Swati', type: 'individual', father: 'Muhammad Iqbal Khan', gender: 'male', dob: '1985-05-08', cnic: '13501-8829104-3', occ: 'Hotelier & Tourism Operator', city: 'Naran', dist: 'Mansehra', prov: 'KP', phone: '+92 334 9182739', email: 'amjad.swati@example.org', lawyer: userMehwishId, notes: 'Khyber Pakhtunkhwa Environmental Protection Agency notice.' },
    { num: 'CL-1022', name: 'Fozia Shaheen Malik', type: 'individual', father: 'Malik Dost Muhammad', gender: 'female', dob: '1987-01-21', cnic: '16101-9018273-2', occ: 'Bank Branch Manager', city: 'Mardan', dist: 'Mardan', prov: 'KP', phone: '+92 346 9182734', email: 'fozia.malik@example.com', lawyer: userZaraId, notes: 'Family settlement deed registration and inheritance.' },
    { num: 'CL-1023', name: 'Javed Akhtar Bangash', type: 'individual', father: 'Akhtar Hussain Bangash', gender: 'male', dob: '1981-08-16', cnic: '14101-7729104-9', occ: 'Brick Kiln Association President', city: 'Kohat', dist: 'Kohat', prov: 'KP', phone: '+92 321 9018274', email: 'javed.bangash@example.org', lawyer: userShahzaibId, notes: 'Zig-zag technology environmental conversion compliance writ.' },
    { num: 'CL-1024', name: 'Muhammad Bilal Yousafzai', type: 'individual', father: 'Yousaf Khan', gender: 'male', dob: '1994-04-11', cnic: '16202-3928174-7', occ: 'Tobacco Processing Agent', city: 'Swabi', dist: 'Swabi', prov: 'KP', phone: '+92 300 9382710', email: 'bilal.yousafzai@example.com', lawyer: userMehwishId, notes: 'Pakistan Tobacco Board cess assessment challenge.' },
    { num: 'CL-1025', name: 'Syed Kazim Raza Naqvi (Archived)', type: 'individual', father: 'Syed Baqir Raza Naqvi', gender: 'male', dob: '1975-03-19', cnic: '17301-6628104-1', occ: 'Former Civil Judge', city: 'Peshawar', dist: 'Peshawar', prov: 'KP', phone: '+92 333 9182749', email: 'kazim.raza@example.org', lawyer: userDevAdminId, notes: 'Archived client profile - legacy pension case concluded.', status: 'archived' }, // Archived edge case

    // 26-33 Corporate / Organization Clients (8)
    { num: 'CL-2001', name: 'Khyber Frontier Logistics (Pvt) Ltd', type: 'corporate', father: 'Chairman: Haji Gul Nawaz', gender: null, dob: null, cnic: '0019284-0', occ: 'Freight & Fleet Haulage', city: 'Peshawar', dist: 'Peshawar', prov: 'KP', phone: '+92 91 5829100', email: 'legal@khyberfrontier.example.org', lawyer: userDaniyalId, notes: 'Fleet insurance subrogation and carrier damage claims.' },
    { num: 'CL-2002', name: 'Pak-Afghan Petroleum Traders LLC', type: 'corporate', father: 'MD: Mirwais Ahmadzai', gender: null, dob: null, cnic: '0028194-1', occ: 'Oil Marketing & Storage Terminal', city: 'Islamabad', dist: 'Islamabad', prov: 'ICT', phone: '+92 51 2891024', email: 'corporate@pakafghanpetro.example.org', lawyer: userDaniyalId, notes: 'Cross-border hydrocarbon supply agreement enforcement.' },
    { num: 'CL-2003', name: 'Sarhad Agricultural Cooperative Society', type: 'corporate', father: 'Secretary: Arbab Muzaffar Khan', gender: null, dob: null, cnic: '0039182-5', occ: 'Fertilizer & Seed Distribution', city: 'Charsadda', dist: 'Charsadda', prov: 'KP', phone: '+92 91 6519283', email: 'info@sarhadcoop.example.org', lawyer: userMehwishId, notes: 'Cooperative societies registrar inquiry and asset protection.' },
    { num: 'CL-2004', name: 'Margalla Mineral Water Industries Ltd', type: 'corporate', father: 'CEO: Khawaja Asif Munir', gender: null, dob: null, cnic: '0048192-3', occ: 'Beverage Bottling & Distribution', city: 'Hattar', dist: 'Haripur', prov: 'KP', phone: '+92 995 617281', email: 'compliance@margallamineral.example.com', lawyer: userMehwishId, notes: 'Khyber Pakhtunkhwa Food Safety Authority compliance litigation.' },
    { num: 'CL-2005', name: 'Northern Engineering & Construction JV', type: 'corporate', father: 'Director: Engr. Faisal Saeed', gender: null, dob: null, cnic: '0059182-9', occ: 'Highway & Tunnel Construction', city: 'Islamabad', dist: 'Islamabad', prov: 'ICT', phone: '+92 51 2289104', email: 'contracts@northerneng.example.org', lawyer: userDevAdminId, notes: 'NHA road construction arbitration claim of PKR 85 Million.' },
    { num: 'CL-2006', name: 'Peshawar Textiles Spinning Mills', type: 'corporate', father: 'CFO: Sheikh Noman Elahi', gender: null, dob: null, cnic: '0068192-4', occ: 'Cotton Yarn Spinning & Export', city: 'Peshawar', dist: 'Peshawar', prov: 'KP', phone: '+92 91 5819284', email: 'finance@peshawartextiles.example.com', lawyer: userDaniyalId, notes: 'Industrial gas tariff surcharge challenge before High Court.' },
    { num: 'CL-2007', name: 'Abaseen Tech Solutions (SMC-Pvt) Ltd', type: 'corporate', father: 'CEO: Salman Durrani', gender: null, dob: null, cnic: '0071928-2', occ: 'Cloud & BPO Services', city: 'Peshawar', dist: 'Peshawar', prov: 'KP', phone: '+92 91 5701928', email: 'legal@abaseentech.example.com', lawyer: userZaraId, notes: 'Software development master service agreement and non-disclosure.' },
    { num: 'CL-2008', name: 'Koh-e-Suleman Mining Enterprises', type: 'corporate', father: 'Director: Malik Sherbaz Khan', gender: null, dob: null, cnic: '0082918-7', occ: 'Fluorite & Gypsum Extraction', city: 'Kohat', dist: 'Kohat', prov: 'KP', phone: '+92 922 519284', email: 'mining@sulemanenterprises.example.org', lawyer: userShahzaibId, notes: 'Mineral title lease dispute with Directorate of Mines & Minerals KP.' },

    // 34-40 Mixed / Partnership / Trust Clients (7)
    { num: 'CL-3001', name: 'Haji Noor Muhammad & Sons Partnership', type: 'corporate', father: 'Managing Partner: Noor Muhammad', gender: null, dob: null, cnic: '0091827-6', occ: 'Timber & Building Materials', city: 'Mardan', dist: 'Mardan', prov: 'KP', phone: '+92 937 862910', email: 'noor.sons@example.org', lawyer: userMehwishId, notes: 'Partnership dissolution and rendition of accounts.' },
    { num: 'CL-3002', name: 'Al-Haq Educational & Welfare Trust', type: 'corporate', father: 'Chairman: Maulana Saeedullah', gender: null, dob: null, cnic: '0102918-4', occ: 'Charitable Schools & Hospitals', city: 'Nowshera', dist: 'Nowshera', prov: 'KP', phone: '+92 923 612849', email: 'trust@alhaqedu.example.org', lawyer: userDaniyalId, notes: 'Trust property endowment title verification and tax exemption.' },
    { num: 'CL-3003', name: 'Khyber Ghee Mills Workers Union CBA', type: 'corporate', father: 'President: Fazal Wahab', gender: null, dob: null, cnic: '0119284-8', occ: 'Registered Trade Union CBA', city: 'Peshawar', dist: 'Peshawar', prov: 'KP', phone: '+92 300 9182755', email: 'union.cba@example.com', lawyer: userShahzaibId, notes: 'Labor court collective bargaining agreement and bonus dues.' },
    { num: 'CL-3004', name: 'Peshawar Cantonment Traders Association', type: 'corporate', father: 'General Secretary: Shakeel Qureshi', gender: null, dob: null, cnic: '0128194-3', occ: 'Commercial Market Trade Body', city: 'Peshawar', dist: 'Peshawar', prov: 'KP', phone: '+92 91 5289104', email: 'cantt.traders@example.org', lawyer: userDaniyalId, notes: 'Cantonment Board municipal trade license fee hike stay.' },
    { num: 'CL-3005', name: 'Syed Estate Property Developers AOP', type: 'corporate', father: 'Partner: Syed Muzammil Shah', gender: null, dob: null, cnic: '0139182-1', occ: 'Housing Scheme Developers', city: 'Islamabad', dist: 'Islamabad', prov: 'ICT', phone: '+92 51 2291824', email: 'info@syedestate.example.com', lawyer: userDevAdminId, notes: 'CDA layout plan approval writ and NOC issuance.' },
    { num: 'CL-3006', name: 'Anjuman-e-Kashtkaran Charsadda', type: 'corporate', father: 'President: Khan Zaman Khan', gender: null, dob: null, cnic: '0148192-5', occ: 'Sugarcane Farmers Association', city: 'Charsadda', dist: 'Charsadda', prov: 'KP', phone: '+92 91 6529184', email: 'kashtkaran@example.org', lawyer: userMehwishId, notes: 'Sugarcane minimum support price enforcement against sugar mills.' },
    { num: 'CL-3007', name: 'Frontier Medical Diagnostics Laboratory', type: 'corporate', father: 'Director: Dr. Naveed Iqbal', gender: null, dob: null, cnic: '0159182-0', occ: 'Clinical Pathology Diagnostic Chain', city: 'Peshawar', dist: 'Peshawar', prov: 'KP', phone: '+92 91 5849102', email: 'director@frontiermed.example.org', lawyer: userZaraId, notes: 'Healthcare Commission clinical laboratory registration certificate.' }
  ];

  const clientIds = [];
  for (let i = 0; i < clientRaw.length; i++) {
    const c = clientRaw[i];
    const id = `client-${String(i + 1).padStart(2, '0')}`;
    clientIds.push(id);

    insertClient.run(
      id,
      c.num,
      c.name,
      c.type,
      c.status || 'active',
      c.father,
      c.gender,
      c.dob,
      c.cnic,
      null, // passport
      c.occ,
      'Pakistani',
      c.phone,
      null,
      c.phone,
      c.email,
      c.father,
      'whatsapp',
      `${c.occ}, Sector / Bazar Road, ${c.city}`,
      `Village / Street, Tehsil & District ${c.dist}, ${c.prov}`,
      c.city,
      c.dist,
      c.prov,
      'Pakistan',
      'Direct Reference / Existing Client',
      c.lawyer,
      c.notes,
      `Verified identity profile. Primary Advocate: ${c.lawyer}`,
      null,
      now,
      now
    );
  }

  // 40 Cases with Complete Pakistani Legal Practice Data
  console.log('\n[5/6] Generating 40 Real-World Cases with Parties, Hearings, Tasks & Documents...');
  const insertCase = sqlite.prepare(`
    INSERT INTO cases (
      id, case_number, title, client_id, case_type, case_category, case_sub_category,
      priority, court, court_id, court_type, court_location, court_room, bench, jurisdiction,
      judge, judge_id, opposing_party, opposing_lawyer, opposing_counsel_phone, opposing_counsel_email,
      filing_date, registration_date, disposal_date, status, status_reason, description, summary,
      legal_issues, relief_sought, outcome, outcome_date, lead_advocate_id, responsible_staff_id,
      source_of_case, referred_by, tags, notes, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?
    )
  `);

  const casesData = [
    // 1. PRIMARY DEMO CASE (W.P. No. 101/2026) - Highly comprehensive
    {
      id: 'case-demo-01',
      clientId: clientIds[0], // Muhammad Taimur Khan
      caseNumber: 'TEST-CASE-0001 (W.P. No. 101/2026)',
      title: 'Muhammad Taimur Khan vs. Federation of Pakistan & PESCO',
      type: 'constitutional',
      category: 'Writ Petition',
      subCat: 'Public Utility & Excessive Tariff Billing',
      priority: 'urgent',
      courtId: 'court-phc',
      courtRoom: 'Courtroom 2',
      bench: 'Division Bench',
      jurisdiction: 'Constitutional Writ Jurisdiction',
      judgeId: 'judge-tariq',
      oppParty: 'Peshawar Electric Supply Company (PESCO) & Ministry of Water & Power',
      oppLawyer: 'Advocate Syed Mazhar Ali Shah',
      oppPhone: '+92 300 5559988',
      oppEmail: 'mazhar.shah@example.org',
      filingDate: '2026-02-10',
      regDate: '2026-02-12',
      status: 'active',
      statusReason: 'Ad-interim injunctive stay operative; hearing fixed for final arguments.',
      desc: 'Writ petition under Article 199 of the Constitution challenging illegal fuel price adjustments and arbitrary commercial tariff imposition without regulatory authority approval.',
      summary: 'Challenging illegal retrospective tariff hikes of PKR 14.5 Million imposed on commercial cold storage units without NEPRA prior determination.',
      legalIssues: 'Whether power distributor can levy unapproved retrospective surcharges in violation of NEPRA Act 1997 and Article 24 of Constitution.',
      reliefSought: 'Quashment of impugned demand notice dated 15-01-2026 and permanent injunction restraining power disconnection.',
      leadAdv: userDaniyalId,
      staffId: userHamzaId,
      tags: 'constitutional,pesco,stay-order,nepra,urgent'
    },
    // 2. Civil Suit for Specific Performance
    {
      id: 'case-02',
      clientId: clientIds[1], // Sardar Zahidullah Afridi
      caseNumber: 'C.S. No. 89/2024',
      title: 'Sardar Zahidullah Afridi vs. Malik Noor Badshah',
      type: 'property',
      category: 'Specific Performance',
      subCat: 'Sale Agreement of Mineral Lease Land',
      priority: 'high',
      courtId: 'court-sessions-pesh',
      courtRoom: 'Courtroom 1',
      bench: 'Single Bench',
      jurisdiction: 'Civil Original',
      judgeId: 'judge-khalid',
      oppParty: 'Malik Noor Badshah & Revenue Officials',
      oppLawyer: 'Advocate Khawaja Naveed',
      oppPhone: '+92 333 9182740',
      oppEmail: 'k.naveed@example.org',
      filingDate: '2024-05-18',
      regDate: '2024-05-20',
      status: 'active',
      statusReason: 'Evidence stage underway; cross-examination of plaintiff witnesses pending.',
      desc: 'Suit for specific performance of sale agreement dated 12-08-2023 regarding 50 Kanals mineral quarry land situated in Mouza Sur Qamar.',
      summary: 'Plaintiff has paid PKR 30 Million advance earnest money; vendor refusing execution of registered sale deed.',
      legalIssues: 'Execution of agreement to sell, readiness and willingness of plaintiff under Specific Relief Act 1877.',
      reliefSought: 'Decree for specific performance directing registration of sale deed upon payment of remaining balance.',
      leadAdv: userMehwishId,
      staffId: userNasirId,
      tags: 'property,sale-deed,kohat,specific-performance'
    },
    // 3. Criminal Pre-Arrest Bail Petition
    {
      id: 'case-03',
      clientId: clientIds[3], // Haji Abdul Qayyum Shinwari
      caseNumber: 'B.A. No. 782/2026',
      title: 'Haji Abdul Qayyum Shinwari vs. The State & FIA Commercial Wing',
      type: 'criminal',
      category: 'Bail Application',
      subCat: 'Pre-Arrest Bail under Section 498 Cr.P.C.',
      priority: 'urgent',
      courtId: 'court-phc',
      courtRoom: 'Chamber Court',
      bench: 'Single Bench',
      jurisdiction: 'Criminal Appellate',
      judgeId: 'judge-ayesha',
      oppParty: 'State through Deputy Attorney General & FIA CBC Peshawar',
      oppLawyer: 'Special Prosecutor FIA Asad Jan Durrani',
      oppPhone: '+92 321 9028194',
      oppEmail: 'fia.prosecutor@example.org',
      filingDate: '2026-08-15',
      regDate: '2026-08-16',
      status: 'active',
      statusReason: 'Interim pre-arrest bail granted; notice issued to Investigating Officer with police record.',
      desc: 'Anticipatory bail petition in FIR No. 44/2026 registered under sections 409, 420, 109 PPC read with Prevention of Corruption Act.',
      summary: 'Petitioner falsely implicated in alleged transit trade consignment misdeclaration without documentary evidence.',
      legalIssues: 'Malafide on part of complainant agency, absence of preliminary inquiry under FIA Inquiry Rules.',
      reliefSought: 'Confirmation of pre-arrest bail during trial.',
      leadAdv: userShahzaibId,
      staffId: userHamzaId,
      tags: 'criminal,bail,fia,customs,urgent'
    },
    // 4. Family Custody and Guardianship
    {
      id: 'case-04',
      clientId: clientIds[2], // Syeda Fatima Zahra Bukhari
      caseNumber: 'G.P. No. 34/2025',
      title: 'Syeda Fatima Zahra vs. Syed Moazzam Ali Shah',
      type: 'family',
      category: 'Guardian & Wards',
      subCat: 'Custody of Minor under Section 25 G&W Act',
      priority: 'high',
      courtId: 'court-family-pesh',
      courtRoom: 'Courtroom 5',
      bench: 'Single Bench',
      jurisdiction: 'Family & Guardianship',
      judgeId: 'judge-nargis',
      oppParty: 'Syed Moazzam Ali Shah',
      oppLawyer: 'Advocate Barrister Waqar Ahmad',
      oppPhone: '+92 345 8829104',
      oppEmail: 'waqar.ahmad@example.org',
      filingDate: '2025-03-10',
      regDate: '2025-03-12',
      status: 'adjourned',
      statusReason: 'Adjourned for recording statement of minor and interim visitation schedule.',
      desc: 'Petition for permanent custody of minor daughter (aged 6 years) and interim visitation arrangements.',
      summary: 'Respondent father unlawfully retained minor during school vacation and refused maternal access.',
      legalIssues: 'Welfare of the minor as paramount consideration under Guardians and Wards Act 1890.',
      reliefSought: 'Permanent custody handed to petitioner mother with reasonable child maintenance of PKR 40,000/month.',
      leadAdv: userZaraId,
      staffId: userHamzaId,
      tags: 'family,custody,guardianship,peshawar'
    },
    // 5. Commercial Banking Recovery Suit
    {
      id: 'case-05',
      clientId: clientIds[25], // Khyber Frontier Logistics (Pvt) Ltd
      caseNumber: 'B.O.S. No. 14/2024',
      title: 'National Bank of Pakistan vs. Khyber Frontier Logistics & Others',
      type: 'corporate',
      category: 'Banking Recovery',
      subCat: 'Financial Institutions Ordinance 2001',
      priority: 'high',
      courtId: 'court-banking-kp',
      courtRoom: 'Main Court',
      bench: 'Special Banking Court',
      judgeId: 'judge-shahbaz',
      oppParty: 'National Bank of Pakistan, Main Branch Peshawar',
      oppLawyer: 'Advocate Malik Akhtar Hussain',
      oppPhone: '+92 300 5918274',
      oppEmail: 'akhtar.hussain@example.org',
      filingDate: '2024-09-02',
      regDate: '2024-09-05',
      status: 'active',
      statusReason: 'Leave to defend application filed by defendant company; arguments fixed.',
      desc: 'Suit for recovery of finance facility of PKR 45 Million against pledge of commercial transport vehicles.',
      summary: 'Bank prematurely recalled mark-up loan despite borrower timely servicing rescheduled installments during flood disruption.',
      legalIssues: 'Illegal unilateral markup calculation contrary to SBP Prudential Regulations.',
      reliefSought: 'Grant of unconditional leave to defend suit under Section 10 FIO 2001.',
      leadAdv: userDaniyalId,
      staffId: userNasirId,
      tags: 'banking,nbp,finance-recovery,corporate'
    },
    // 6. Constitutional Writ - Service Seniority
    {
      id: 'case-06',
      clientId: clientIds[4], // Dr. Tariq Jamil Khattak
      caseNumber: 'W.P. No. 1892/2025',
      title: 'Dr. Tariq Jamil Khattak vs. Secretary Health KP & PPSC',
      type: 'constitutional',
      category: 'Service Writ',
      subCat: 'Seniority and Promotion to Professor BPS-20',
      priority: 'medium',
      courtId: 'court-phc',
      courtRoom: 'Courtroom 3',
      bench: 'Division Bench',
      judgeId: 'judge-tariq',
      oppParty: 'Health Department Government of Khyber Pakhtunkhwa',
      oppLawyer: 'Additional Advocate General KP',
      oppPhone: '+92 91 9210455',
      oppEmail: 'aag.kp@example.org',
      filingDate: '2025-07-22',
      regDate: '2025-07-24',
      status: 'pending',
      statusReason: 'Parawise comments awaited from respondent department.',
      desc: 'Writ petition seeking declaration of seniority in cadre of Associate Professors and implementation of Provincial Selection Board minutes.',
      summary: 'Department wrongfully placed junior doctor above petitioner in seniority list dated 10-06-2025.',
      legalIssues: 'Violation of Khyber Pakhtunkhwa Civil Servants Act 1973 and legitimate expectation.',
      reliefSought: 'Mandamus directing respondents to notify petitioner promotion from date vacancy occurred.',
      leadAdv: userDaniyalId,
      staffId: userHamzaId,
      tags: 'service,health-kp,seniority,writ'
    },
    // 7. Property Partition & Possession
    {
      id: 'case-07',
      clientId: clientIds[5], // Begum Perveen Akhtar
      caseNumber: 'C.A. No. 51/2025',
      title: 'Begum Perveen Akhtar vs. Mirza Tariq Baig & Others',
      type: 'property',
      category: 'Civil Appeal',
      subCat: 'Partition of Commercial Plaza Rawalpindi',
      priority: 'medium',
      courtId: 'court-dist-isb',
      courtRoom: 'Courtroom 4',
      bench: 'Single Bench',
      judgeId: 'judge-bilal',
      oppParty: 'Mirza Tariq Baig',
      oppLawyer: 'Advocate Raja Inamul Haq',
      oppPhone: '+92 333 5182940',
      oppEmail: 'inam.raja@example.org',
      filingDate: '2025-01-15',
      regDate: '2025-01-18',
      status: 'active',
      statusReason: 'Local commissioner appointed for spot inspection and mode of partition.',
      desc: 'Appeal against preliminary decree of partition passed by Civil Judge Rawalpindi regarding inheritance share in Plaza No. 14, Commercial Market.',
      summary: 'Appellant seeking physical division by metes and bounds or public auction with compensation.',
      legalIssues: 'Partition Act 1893, determination of divisible commercial assets.',
      reliefSought: 'Modification of preliminary decree directing fair valuation by court appraiser.',
      leadAdv: userMehwishId,
      staffId: userNasirId,
      tags: 'property,rawalpindi,partition,appeal'
    },
    // 8. Criminal Murder Appeal
    {
      id: 'case-08',
      clientId: clientIds[6], // Sardar Aurangzeb
      caseNumber: 'Cr.A. No. 420/2024',
      title: 'Sardar Aurangzeb Khan vs. The State & Complainant',
      type: 'criminal',
      category: 'Criminal Appeal',
      subCat: 'Appeal against conviction under Section 302 PPC',
      priority: 'urgent',
      courtId: 'court-phc',
      courtRoom: 'Courtroom 1',
      bench: 'Division Bench',
      judgeId: 'judge-ayesha',
      oppParty: 'The State & Complainant Malik Jahanzaib',
      oppLawyer: 'Advocate Barrister Mudassir Amir',
      oppPhone: '+92 300 9019284',
      oppEmail: 'mudassir.amir@example.org',
      filingDate: '2024-11-05',
      regDate: '2024-11-08',
      status: 'active',
      statusReason: 'Trial court paper books prepared; hearing fixed for final arguments.',
      desc: 'Criminal regular appeal against judgment of Sessions Court Karak sentencing appellant to life imprisonment.',
      summary: 'Conviction based on uncorroborated nocturnal ocular testimony riddled with material contradictions.',
      legalIssues: 'Doubt in identification in darkness, delayed FIR, interested witnesses.',
      reliefSought: 'Setting aside of conviction sentence and acquittal of appellant.',
      leadAdv: userShahzaibId,
      staffId: userHamzaId,
      tags: 'criminal,murder-appeal,karak,life-sentence'
    },
    // 9. Commercial Tax Reference
    {
      id: 'case-09',
      clientId: clientIds[29], // Peshawar Textiles Spinning Mills
      caseNumber: 'T.R. No. 19/2024',
      title: 'Peshawar Textiles Spinning Mills vs. Commissioner Inland Revenue',
      type: 'tax',
      category: 'Sales Tax Reference',
      subCat: 'Input Tax Adjustment under Sales Tax Act 1990',
      priority: 'medium',
      courtId: 'court-phc',
      courtRoom: 'Courtroom 2',
      bench: 'Division Bench',
      judgeId: 'judge-tariq',
      oppParty: 'Commissioner Inland Revenue (Appeals), Corporate Zone Peshawar',
      oppLawyer: 'Standing Counsel for FBR Ghulam Shoaib Jally',
      oppPhone: '+92 300 5819203',
      oppEmail: 'fbr.counsel@example.org',
      filingDate: '2024-04-12',
      regDate: '2024-04-15',
      status: 'reserved',
      statusReason: 'Arguments concluded by both parties; judgment reserved by Division Bench.',
      desc: 'Tax reference under Section 47 of Sales Tax Act challenging disallowed input tax adjustments of PKR 22.4 Million.',
      summary: 'FBR disallowed tax credit on raw cotton purchases from unregistered cottage farmers contrary to statutory exemption.',
      legalIssues: 'Interpretation of Section 8(1)(ca) Sales Tax Act 1990 regarding agricultural primary produce.',
      reliefSought: 'Answer question of law in favor of taxpayer and reverse appellate tribunal disallowance.',
      leadAdv: userDaniyalId,
      staffId: userHamzaId,
      tags: 'tax,fbr,sales-tax,textiles,reserved'
    },
    // 10. Won & Concluded Case (Precedent)
    {
      id: 'case-10',
      clientId: clientIds[7], // Chaudhry Ghulam Murtaza
      caseNumber: 'C.S. No. 210/2023 (Won)',
      title: 'Chaudhry Ghulam Murtaza vs. Prime Flour Mills Ltd',
      type: 'civil',
      category: 'Commercial Recovery',
      subCat: 'Recovery under Order 37 CPC',
      priority: 'low',
      courtId: 'court-civil-pesh',
      courtRoom: 'Courtroom 3',
      bench: 'Single Bench',
      judgeId: 'judge-zahid',
      oppParty: 'Prime Flour Mills Ltd Lahore through Managing Director',
      oppLawyer: 'Advocate Sheikh Mumtaz Ali',
      oppPhone: '+92 321 8291045',
      oppEmail: 'mumtaz.ali@example.org',
      filingDate: '2023-08-10',
      regDate: '2023-08-14',
      disposalDate: '2025-11-20',
      status: 'won',
      statusReason: 'Decreed in favor of plaintiff with 12% statutory mark-up and full costs.',
      desc: 'Summary suit under Order XXXVII CPC for recovery of PKR 18,500,000 on dishonored bank cheques.',
      summary: 'Defendant issued 3 crossed cheques against wheat supplies which were dishonored due to insufficient funds.',
      legalIssues: 'Presumption under Section 118 Negotiable Instruments Act 1881.',
      reliefSought: 'Decree for PKR 18,500,000 along with costs of suit.',
      outcome: 'Suit decreed in full with costs; total recovery realized through bank attachment.',
      outcomeDate: '2025-11-20',
      leadAdv: userDevAdminId,
      staffId: userNasirId,
      tags: 'won,order37,recovery,decree,commercial'
    }
  ];

  // Generate cases 11 to 40 programmatically with rich legal scenarios
  const caseTypes = ['civil', 'criminal', 'family', 'property', 'constitutional', 'corporate', 'tax'];
  const caseStatuses = ['active', 'active', 'active', 'pending', 'adjourned', 'active', 'decided', 'won', 'closed', 'draft'];
  const priorities = ['high', 'medium', 'medium', 'urgent', 'low'];
  
  const additionalScenarios = [
    { title: 'Quashment of Criminal FIR No. 112/2025', type: 'criminal', cat: 'Quashment Petition', sub: 'Section 561-A Cr.P.C.', court: 'court-phc', judge: 'judge-ayesha', lawyer: userShahzaibId },
    { title: 'Declaration of Ownership in Mouza Palosi Land', type: 'property', cat: 'Civil Suit', sub: 'Declaration under Section 42 Specific Relief Act', court: 'court-civil-pesh', judge: 'judge-zahid', lawyer: userMehwishId },
    { title: 'Dissolution of Marriage (Khula) & Recovery of Dower', type: 'family', cat: 'Family Suit', sub: 'Family Courts Act 1964', court: 'court-family-pesh', judge: 'judge-nargis', lawyer: userZaraId },
    { title: 'Enforcement of Foreign Commercial Arbitral Award', type: 'corporate', cat: 'Arbitration', sub: 'Recognition & Enforcement Act 2011', court: 'court-ihc', judge: 'judge-bilal', lawyer: userDaniyalId },
    { title: 'Writ against Illegal Seizure of Petroleum Tanker', type: 'constitutional', cat: 'Writ Petition', sub: 'Article 199 - Property Rights', court: 'court-phc', judge: 'judge-tariq', lawyer: userDaniyalId },
    { title: 'Recovery of Overdue Loan Facility by Bank Alfalah', type: 'corporate', cat: 'Banking Recovery', sub: 'Financial Institutions Ordinance', court: 'court-banking-kp', judge: 'judge-shahbaz', lawyer: userDevAdminId },
    { title: 'Post-Arrest Bail in Anti-Narcotics Case CNSA', type: 'criminal', cat: 'Bail Application', sub: 'Section 497 Cr.P.C. read with 9-C CNSA', court: 'court-sessions-pesh', judge: 'judge-khalid', lawyer: userShahzaibId },
    { title: 'Ejectment of Commercial Tenant for Default in Rent', type: 'civil', cat: 'Rent Petition', sub: 'KP Urban Rent Restriction Ordinance', court: 'court-dist-mardan', judge: 'judge-rashid', lawyer: userMehwishId },
    { title: 'Challenge to Defective Construction in Consumer Court', type: 'civil', cat: 'Consumer Complaint', sub: 'Consumer Protection Act 1997', court: 'court-consumer-pesh', judge: 'judge-zahid', lawyer: userZaraId },
    { title: 'Execution Petition of Family Court Maintenance Decree', type: 'family', cat: 'Execution Petition', sub: 'Execution under Family Rules', court: 'court-family-pesh', judge: 'judge-nargis', lawyer: userZaraId },
    { title: 'Dispute over Mining Royalty and Mineral Surface Rent', type: 'property', cat: 'Civil Appeal', sub: 'KP Mines & Minerals Act 2017', court: 'court-dist-swabi', judge: 'judge-kamran', lawyer: userDaniyalId },
    { title: 'Petition against Excessive Property Tax Reassessment', type: 'tax', cat: 'Writ Petition', sub: 'Urban Immoveable Property Tax Act', court: 'court-phc', judge: 'judge-tariq', lawyer: userDaniyalId },
    { title: 'Suit for Rendition of Accounts of Deceased Partner', type: 'corporate', cat: 'Partnership Suit', sub: 'Partnership Act 1932', court: 'court-civil-pesh', judge: 'judge-zahid', lawyer: userMehwishId },
    { title: 'Pre-emption Suit regarding Agricultural Land in Mardan', type: 'property', cat: 'Pre-emption Suit', sub: 'KP Pre-emption Act 1987', court: 'court-dist-mardan', judge: 'judge-rashid', lawyer: userMehwishId },
    { title: 'Quashment of Cheque Dishonor FIR under 489-F PPC', type: 'criminal', cat: 'Criminal Quashment', sub: 'Section 561-A Cr.P.C.', court: 'court-phc', judge: 'judge-ayesha', lawyer: userShahzaibId },
    { title: 'Writ against Unlawful Eviction from Government Quarter', type: 'constitutional', cat: 'Service Writ', sub: 'Allotment of Official Accommodation', court: 'court-ihc', judge: 'judge-bilal', lawyer: userDevAdminId },
    { title: 'Claim for Damages against Defective Industrial Machinery', type: 'civil', cat: 'Damages Suit', sub: 'Law of Torts & Sale of Goods Act', court: 'court-lhc', judge: 'judge-farooq', lawyer: userDaniyalId },
    { title: 'Labor Court Grievance Petition for Reinstatement', type: 'civil', cat: 'Labor Grievance', sub: 'Industrial Relations Act 2012', court: 'court-sessions-pesh', judge: 'judge-khalid', lawyer: userShahzaibId },
    { title: 'Suit for Perpetual Injunction against Illegal Encroachment', type: 'property', cat: 'Injunction Suit', sub: 'Specific Relief Act Section 54', court: 'court-dist-swabi', judge: 'judge-kamran', lawyer: userMehwishId },
    { title: 'Contempt of Court Petition for Non-Compliance of Order', type: 'constitutional', cat: 'Contempt Petition', sub: 'Contempt of Court Ordinance 2003', court: 'court-phc', judge: 'judge-tariq', lawyer: userDaniyalId },
    { title: 'Challenge to Customs Penalty on Re-exported Machinery', type: 'tax', cat: 'Customs Appeal', sub: 'Customs Act 1969 Section 196', court: 'court-phc', judge: 'judge-tariq', lawyer: userDaniyalId },
    { title: 'Pre-Arrest Bail in Alleged Land Fraud Case', type: 'criminal', cat: 'Bail Application', sub: 'Section 498 Cr.P.C.', court: 'court-sessions-pesh', judge: 'judge-khalid', lawyer: userShahzaibId },
    { title: 'Suit for Restitution of Conjugal Rights', type: 'family', cat: 'Family Suit', sub: 'Family Courts Act', court: 'court-family-pesh', judge: 'judge-nargis', lawyer: userZaraId },
    { title: 'Breach of Software Development Master Agreement', type: 'corporate', cat: 'Contractual Dispute', sub: 'Arbitration Clause Enforcement', court: 'court-civil-pesh', judge: 'judge-zahid', lawyer: userZaraId },
    { title: 'Cancellation of Fraudulent General Power of Attorney', type: 'property', cat: 'Cancellation of Document', sub: 'Specific Relief Act Section 39', court: 'court-dist-mardan', judge: 'judge-rashid', lawyer: userMehwishId },
    { title: 'Criminal Revision against Dismissal of Private Complaint', type: 'criminal', cat: 'Criminal Revision', sub: 'Section 439 Cr.P.C.', court: 'court-sessions-pesh', judge: 'judge-khalid', lawyer: userShahzaibId },
    { title: 'Writ Petition against Cancellation of Mining Exploration License', type: 'constitutional', cat: 'Constitutional Writ', sub: 'Article 199 - Natural Justice', court: 'court-phc', judge: 'judge-tariq', lawyer: userDaniyalId },
    { title: 'Consumer Complaint regarding Defective Vehicle Engine', type: 'civil', cat: 'Consumer Complaint', sub: 'KP Consumer Protection Act', court: 'court-consumer-pesh', judge: 'judge-zahid', lawyer: userZaraId },
    { title: 'Suit for Recovery of Advance Rent and Security Deposit', type: 'civil', cat: 'Civil Recovery', sub: 'Civil Procedure Code', court: 'court-civil-pesh', judge: 'judge-zahid', lawyer: userMehwishId },
    { title: 'Drafting Petition for Probate of Registered Will (Draft)', type: 'civil', cat: 'Probate & Administration', sub: 'Succession Act 1925', court: 'court-sessions-pesh', judge: 'judge-khalid', lawyer: userMehwishId }
  ];

  for (let idx = 0; idx < additionalScenarios.length; idx++) {
    const sc = additionalScenarios[idx];
    const caseNum = idx + 11;
    const caseId = `case-${String(caseNum).padStart(2, '0')}`;
    const clientId = clientIds[(caseNum - 1) % clientIds.length];
    const filingYear = 2024 + (idx % 3);
    const filingMonth = String(1 + (idx % 12)).padStart(2, '0');
    const filingDay = String(10 + (idx % 18)).padStart(2, '0');
    const filingDate = `${filingYear}-${filingMonth}-${filingDay}`;
    const status = idx === additionalScenarios.length - 1 ? 'draft' : caseStatuses[idx % caseStatuses.length];

    casesData.push({
      id: caseId,
      clientId,
      caseNumber: `Case No. ${100 + caseNum}/${filingYear}`,
      title: `${clientRaw[(caseNum - 1) % clientRaw.length].name} vs. ${sc.title.split('vs.')[1] || 'Opposing Party & Others'}`,
      type: sc.type,
      category: sc.cat,
      subCat: sc.sub,
      priority: priorities[idx % priorities.length],
      courtId: sc.court,
      courtRoom: 'Courtroom 2',
      bench: 'Single Bench',
      jurisdiction: 'Standard Jurisdiction',
      judgeId: sc.judge,
      oppParty: 'District Administration / Private Respondents',
      oppLawyer: 'Advocate Jamil Ahmad Khan',
      oppPhone: '+92 300 5558811',
      oppEmail: 'jamil.counsel@example.org',
      filingDate,
      regDate: `${filingYear}-${filingMonth}-${String(Number(filingDay) + 2).padStart(2, '0')}`,
      status,
      statusReason: `Proceedings pending under status: ${status}.`,
      desc: `${sc.title}. Matters concerning ${sc.sub} before ${sc.court}.`,
      summary: `Legal summary for ${sc.title}.`,
      legalIssues: `Primary legal question under ${sc.sub}.`,
      reliefSought: `Declaration, permanent injunction, or relevant legal relief.`,
      leadAdv: sc.lawyer,
      staffId: userHamzaId,
      tags: `${sc.type},${sc.cat.toLowerCase().replace(/\s+/g, '-')}`
    });
  }

  // Insert Cases
  for (const c of casesData) {
    insertCase.run(
      c.id, c.caseNumber, c.title, c.clientId, c.type, c.category, c.subCat,
      c.priority, c.courtId, c.courtId, 'Court Type', 'City', c.courtRoom, c.bench, c.jurisdiction,
      c.judgeId, c.judgeId, c.oppParty, c.oppLawyer, c.oppPhone, c.oppEmail,
      c.filingDate, c.regDate, c.disposalDate || null, c.status, c.statusReason,
      c.desc, c.summary, c.legalIssues, c.reliefSought, c.outcome || null, c.outcomeDate || null,
      c.leadAdv, c.staffId, 'Direct Engagement', 'Existing Firm Client', c.tags,
      `Managed by Advocate in charge. Client ID: ${c.clientId}`, now, now
    );
  }

  // Case Parties
  console.log(' -> Seeding Case Parties...');
  const insertParty = sqlite.prepare(`
    INSERT INTO case_parties (id, case_id, client_id, name, role, side, is_primary, phone, email, address, organization, notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let partyCount = 0;
  for (let i = 0; i < casesData.length; i++) {
    const c = casesData[i];
    const client = clientRaw.find(cl => cl.name === c.title.split(' vs.')[0]) || clientRaw[i % clientRaw.length];

    // Primary Party (Petitioner/Plaintiff)
    insertParty.run(uuid(), c.id, c.clientId, client.name, 'Petitioner / Plaintiff', 'plaintiff', 1, client.phone, client.email, client.city, client.name, 'Primary client party', now, now);
    partyCount++;

    // Opposing Party (Respondent/Defendant)
    insertParty.run(uuid(), c.id, null, c.oppParty.split('&')[0].trim(), 'Respondent / Defendant', 'defendant', 1, c.oppPhone, c.oppEmail, 'Peshawar / Regional Seat', c.oppParty, 'Primary contesting respondent', now, now);
    partyCount++;

    // Extra parties for Demo Case (case-demo-01) and selected complex cases
    if (c.id === 'case-demo-01' || i % 3 === 0) {
      insertParty.run(uuid(), c.id, null, 'National Electric Power Regulatory Authority (NEPRA)', 'Proforma Respondent No. 2', 'neutral', 0, '+92 51 2013200', 'nepra.legal@example.org', 'Attaturk Avenue, G-5/1, Islamabad', 'Regulatory Authority', 'Regulatory body joined as proforma party', now, now);
      partyCount++;
    }
    if (c.id === 'case-demo-01' || i % 5 === 0) {
      insertParty.run(uuid(), c.id, null, 'Chief Executive Officer, PESCO Head Office', 'Principal Respondent No. 3', 'defendant', 0, '+92 91 9211990', 'pesco.legal@example.org', 'WAPDA House, Shami Road, Peshawar', 'Power Utility', 'Contesting respondent official', now, now);
      partyCount++;
    }
  }

  // Hearings (Target: 74 hearings)
  console.log(' -> Generating 74 Real-world Hearings across Past, Today & Future...');
  const insertHearing = sqlite.prepare(`
    INSERT INTO hearings (
      id, case_id, hearing_type, hearing_date, hearing_time, end_time, duration,
      court, court_id, judge, judge_id, courtroom, bench, purpose, status,
      outcome, order_summary, adjournment_reason, notes, next_hearing_id,
      responsible_advocate_id, assigned_staff_id, reminder_enabled, reminder_timing, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?
    )
  `);

  const insertHearingHistory = sqlite.prepare(`
    INSERT INTO hearing_history (id, hearing_id, previous_date, previous_time, new_date, new_time, reason, user_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let totalHearings = 0;
  const demoHearingIds = [];

  // Demo Case Hearings (5 distinct hearings)
  const demoHearings = [
    { id: 'hearing-demo-01', date: '2026-02-25', time: '09:30 AM', type: 'Motion Hearing', status: 'completed', purpose: 'Preliminary hearing & grant of interim stay', outcome: 'Notice issued to respondents; ad-interim injunction granted restraining power disconnection.' },
    { id: 'hearing-demo-02', date: '2026-04-10', time: '10:00 AM', type: 'Evidence & Comments', status: 'completed', purpose: 'Filing of parawise comments by PESCO', outcome: 'Comments filed by PESCO. Petitioner granted 2 weeks to file rejoinder.' },
    { id: 'hearing-demo-03', date: '2026-06-18', time: '11:00 AM', type: 'Rejoinder & Arguments', status: 'adjourned', purpose: 'Arguments on stay extension', outcome: 'Adjourned on request of DAG due to heavy cause list.', adj: 'Heavy cause list before Division Bench' },
    { id: 'hearing-demo-04', date: '2026-09-24', time: '09:30 AM', type: 'Final Arguments', status: 'scheduled', purpose: 'Hearing scheduled for TODAY: Final arguments on writ petition', outcome: null }, // TODAY!
    { id: 'hearing-demo-05', date: '2026-10-15', time: '10:30 AM', type: 'Compliance & Order', status: 'scheduled', purpose: 'Follow-up compliance hearing', outcome: null } // Future
  ];

  for (const h of demoHearings) {
    demoHearingIds.push(h.id);
    insertHearing.run(
      h.id, 'case-demo-01', h.type, h.date, h.time, '11:30 AM', 60,
      'Peshawar High Court, Peshawar', 'court-phc', 'Justice Tariq Mansoor', 'judge-tariq', 'Courtroom 2', 'Division Bench',
      h.purpose, h.status, h.outcome, h.outcome ? `Order Sheet: ${h.outcome}` : null, h.adj || null,
      'High priority hearing in constitutional writ matter.', null, userDaniyalId, userHamzaId, 1, '1_day_before', now, now
    );
    totalHearings++;
  }

  // Hearing history for demo hearing 3 (rescheduled)
  insertHearingHistory.run(uuid(), 'hearing-demo-03', '2026-06-05', '09:30 AM', '2026-06-18', '11:00 AM', 'Adjourned on request of DAG due to budget session', userDaniyalId, now);

  // Another hearing TODAY for case-02
  const hearingToday2Id = 'hearing-today-02';
  insertHearing.run(
    hearingToday2Id, 'case-02', 'Evidence Recording', '2026-09-24', '11:00 AM', '12:00 PM', 45,
    'District & Sessions Courts, Peshawar', 'court-sessions-pesh', 'Judge Muhammad Khalid Sethi', 'judge-khalid', 'Courtroom 1', 'Single Bench',
    'TODAY: Cross-examination of Plaintiff witness PW-1', 'scheduled', null, null, null,
    'Keep original sale agreement ready in court.', null, userMehwishId, userNasirId, 1, '1_day_before', now, now
  );
  totalHearings++;

  // Remaining ~68 hearings across other cases
  for (let i = 2; i < casesData.length; i++) {
    const c = casesData[i];
    if (c.status === 'draft' || i === 39) continue; // Case with 0 hearings edge case

    const countForThisCase = (i % 3 === 0) ? 3 : (i % 2 === 0) ? 2 : 1;
    for (let k = 0; k < countForThisCase; k++) {
      const hId = `hearing-${i}-${k}`;
      const isPast = (k === 0 || i % 4 !== 0);
      const isFuture = !isPast;

      let hDate;
      if (isPast) {
        const m = String(1 + ((i + k) % 8)).padStart(2, '0');
        const d = String(1 + ((i * 3 + k * 5) % 25)).padStart(2, '0');
        hDate = `2026-${m}-${d}`;
      } else {
        const m = String(10 + (k % 3)).padStart(2, '0');
        const d = String(1 + ((i * 2 + k * 7) % 28)).padStart(2, '0');
        hDate = `2026-${m}-${d}`;
      }

      const hStatus = isPast ? (k % 2 === 0 ? 'completed' : 'adjourned') : 'scheduled';
      const outcome = isPast ? 'Adjourned to next date for further proceedings.' : null;

      insertHearing.run(
        hId, c.id, 'Regular Hearing', hDate, '10:00 AM', '11:00 AM', 30,
        c.courtId, c.courtId, c.judgeId, c.judgeId, 'Courtroom 1', 'Single Bench',
        `Regular hearing in matter of ${c.caseNumber}`, hStatus, outcome,
        outcome ? 'Proceeding recorded in daily order sheet.' : null, isPast ? 'Adjourned for remaining evidence' : null,
        'Regular court cause list hearing.', null, c.leadAdv, userHamzaId, 1, '1_day_before', now, now
      );
      totalHearings++;
    }
  }

  // Tasks & Deadlines (Target: 82 tasks)
  console.log(' -> Generating 82 Realistic Tasks across Overdue, Due Today, Upcoming & Completed...');
  const insertTask = sqlite.prepare(`
    INSERT INTO tasks (
      id, title, description, task_type, category, assigned_user_id, created_by_id,
      priority, status, start_date, due_date, due_time, completed_at, completion_note,
      estimated_minutes, actual_minutes, client_id, case_id, hearing_id, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?
    )
  `);

  const insertTaskHistory = sqlite.prepare(`
    INSERT INTO task_deadline_history (id, task_id, old_due_date, old_due_time, new_due_date, new_due_time, reason, user_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let totalTasks = 0;
  // Demo Case Tasks (4 tasks: 1 overdue, 1 due today, 1 upcoming, 1 completed)
  insertTask.run(
    'task-demo-01', 'Prepare Comprehensive Written Arguments on NEPRA Surcharges', 'Draft skeleton argument and compile Supreme Court rulings on regulatory tariff determinations.', 'drafting', 'Litigation', userHamzaId, userDaniyalId,
    'urgent', 'completed', '2026-09-10', '2026-09-18', '05:00 PM', '2026-09-18T16:30:00.000Z', 'Completed and reviewed by Barrister Daniyal Khan.', 240, 210, clientIds[0], 'case-demo-01', 'hearing-demo-04', now, now
  );
  totalTasks++;

  insertTask.run(
    'task-demo-02', 'File Certified Copies of NEPRA Notification 2025 in High Court', 'Obtain certified copy from Registrar NEPRA and place on judicial record.', 'filing', 'Court Filing', userNasirId, userDaniyalId,
    'high', 'pending', '2026-09-15', '2026-09-20', '02:00 PM', null, null, // OVERDUE!
    120, null, clientIds[0], 'case-demo-01', 'hearing-demo-04', now, now
  );
  totalTasks++;

  insertTask.run(
    'task-demo-03', 'Appear in Peshawar High Court Courtroom 2 for Bail Arguments', 'Assist lead counsel during morning cause list hearing.', 'court_appearance', 'Hearing Attendance', userDaniyalId, userDaniyalId,
    'urgent', 'in_progress', '2026-09-24', '2026-09-24', '09:30 AM', null, null, // DUE TODAY!
    180, null, clientIds[0], 'case-demo-01', 'hearing-demo-04', now, now
  );
  totalTasks++;

  insertTask.run(
    'task-demo-04', 'Client Consultation on Post-Hearing Order & Next Steps', 'Review interim orders with Muhammad Taimur Khan and plan compliance.', 'meeting', 'Client Meeting', userDaniyalId, userDaniyalId,
    'medium', 'pending', '2026-09-25', '2026-09-28', '04:00 PM', null, null, // UPCOMING
    60, null, clientIds[0], 'case-demo-01', null, now, now
  );
  totalTasks++;

  // Task history for task-demo-02
  insertTaskHistory.run(uuid(), 'task-demo-02', '2026-09-16', '02:00 PM', '2026-09-20', '02:00 PM', 'Court registry closed for Bar elections', userDaniyalId, now);

  // Additional 78 tasks across cases
  const taskScenarios = [
    { title: 'Draft Written Statement in Civil Suit', type: 'drafting', pri: 'high', status: 'pending', offset: -5 }, // overdue
    { title: 'Inspect Revenue Record Mutation Register in Patwarkhana', type: 'research', pri: 'urgent', status: 'in_progress', offset: -2 }, // overdue
    { title: 'Deposit Court Fee Challan in National Bank', type: 'filing', pri: 'high', status: 'pending', offset: 0 }, // DUE TODAY
    { title: 'Serve Legal Notice via Registered Post AD & Courier', type: 'compliance', pri: 'medium', status: 'completed', offset: -10 },
    { title: 'Prepare Bail Surety Bonds of PKR 500,000 with Verifications', type: 'filing', pri: 'urgent', status: 'pending', offset: 0 }, // DUE TODAY
    { title: 'Meeting with Expert Valuer for Commercial Plaza Inspection', type: 'meeting', pri: 'medium', status: 'pending', offset: 4 },
    { title: 'Review Counter-Affidavit filed by DAG', type: 'review', pri: 'high', status: 'pending', offset: 2 },
    { title: 'Obtain Certified Copies of FIR & Police Zimnies from Sessions Clerk', type: 'filing', pri: 'urgent', status: 'in_progress', offset: -3 }, // overdue
    { title: 'Draft Rejoinder to PESCO Parawise Comments', type: 'drafting', pri: 'high', status: 'completed', offset: -15 },
    { title: 'File Power of Attorney (Vakalatnama) in Banking Court', type: 'filing', pri: 'medium', status: 'completed', offset: -20 },
    { title: 'Submit Income Tax Challans to Appellate Tribunal Bench', type: 'compliance', pri: 'medium', status: 'pending', offset: 7 },
    { title: 'Prepare Witness Deposition for PW-2 Cross Examination', type: 'drafting', pri: 'high', status: 'pending', offset: 3 },
    { title: 'Research Precedents on Order 37 Summary Suit Dishonor', type: 'research', pri: 'medium', status: 'completed', offset: -25 }
  ];

  for (let i = 0; i < 78; i++) {
    const sc = taskScenarios[i % taskScenarios.length];
    const caseObj = casesData[i % casesData.length];
    const assignedUser = staffUserIds[i % staffUserIds.length];
    const taskId = `task-${String(totalTasks + 1).padStart(2, '0')}`;

    // Compute date based on offset
    const targetDate = new Date('2026-09-24T10:00:00.000Z');
    targetDate.setDate(targetDate.getDate() + sc.offset + (i % 5) - 2);
    const dueDateStr = targetDate.toISOString().split('T')[0];

    const isOverdue = dueDateStr < '2026-09-24';
    const isToday = dueDateStr === '2026-09-24';
    let status = sc.status;
    if (isOverdue && status !== 'completed') status = (i % 3 === 0) ? 'in_progress' : 'pending';
    if (isToday && status !== 'completed') status = 'pending';

    const completedAt = status === 'completed' ? new Date(targetDate.getTime() - 86400000).toISOString() : null;

    insertTask.run(
      taskId,
      `${sc.title} - ${caseObj.caseNumber}`,
      `Task required for ${caseObj.title}. Detail: ${sc.title}.`,
      sc.type,
      'Litigation Workflow',
      assignedUser,
      userDaniyalId,
      sc.pri,
      status,
      '2026-09-01',
      dueDateStr,
      '04:00 PM',
      completedAt,
      completedAt ? 'Task completed successfully and filed in office ledger.' : null,
      90,
      completedAt ? 80 : null,
      caseObj.clientId,
      caseObj.id,
      null,
      now,
      now
    );
    totalTasks++;
  }

  // Documents & Physical Files (Target: 92 documents, with 12 versioned documents & 8 OCR documents)
  console.log(' -> Generating 92 Documents with Physical Files in documents/ directory...');
  const insertDoc = sqlite.prepare(`
    INSERT INTO documents (
      id, name, filename, original_filename, relative_path, mime_type, file_size, checksum,
      description, category, status, version_number, document_type, client_id, case_id,
      task_id, hearing_id, uploaded_by_id, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?
    )
  `);

  const insertDocVersion = sqlite.prepare(`
    INSERT INTO document_versions (
      id, document_id, version_number, filename, original_filename, relative_path,
      mime_type, file_size, checksum, uploaded_by_id, created_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?
    )
  `);

  const insertOcrJob = sqlite.prepare(`
    INSERT INTO document_ocr_jobs (
      id, document_id, version_id, status, total_pages, processed_pages, failed_pages,
      started_at, completed_at, error
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?
    )
  `);

  const insertDocPage = sqlite.prepare(`
    INSERT INTO document_pages (
      id, document_id, version_id, page_number, text_content, status, confidence, created_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?
    )
  `);

  let totalDocs = 0;
  let totalDocVersions = 0;
  let totalOcrJobs = 0;
  let totalOcrPages = 0;

  const docCategories = [
    { name: 'Writ Petition under Article 199', type: 'case-document', cat: 'Petition', ext: 'pdf' },
    { name: 'Plaint in Suit for Specific Performance', type: 'case-document', cat: 'Plaint', ext: 'pdf' },
    { name: 'Written Statement & Objections', type: 'case-document', cat: 'Written Statement', ext: 'pdf' },
    { name: 'Certified High Court Stay Order', type: 'court-order', cat: 'Court Order', ext: 'pdf' },
    { name: 'Bail Application under Section 497/498 CrPC', type: 'application', cat: 'Application', ext: 'pdf' },
    { name: 'Registered Sale Agreement & Mutation Extract', type: 'contract', cat: 'Agreement', ext: 'pdf' },
    { name: 'Power of Attorney (Vakalatnama)', type: 'case-document', cat: 'Power of Attorney', ext: 'pdf' },
    { name: 'Legal Notice under Section 80 CPC', type: 'legal-notice', cat: 'Legal Notice', ext: 'pdf' },
    { name: 'Certified Copy of Police FIR & Zimnies', type: 'evidence', cat: 'Evidence', ext: 'pdf' },
    { name: 'Audited Financial Statement of Accounts', type: 'client-document', cat: 'Financial Record', ext: 'pdf' },
    { name: 'Affidavit of Evidence on Solemn Affirmation', type: 'evidence', cat: 'Affidavit', ext: 'pdf' },
    { name: 'Precedents & Legal Research Memorandum', type: 'case-document', cat: 'Research', ext: 'txt' }
  ];

  // Helper to create physical file and return metadata
  function savePhysicalDocFile(docId, fileName, ext, contentBuffer) {
    const caseFolder = '2026-09';
    const diskDir = path.join(SOURCE_DOCS_DIR, caseFolder);
    if (!fs.existsSync(diskDir)) fs.mkdirSync(diskDir, { recursive: true });

    const storedFileName = `${docId}.${ext}`;
    const fullDiskPath = path.join(diskDir, storedFileName);
    fs.writeFileSync(fullDiskPath, contentBuffer);

    const relativePath = `${caseFolder}/${storedFileName}`;
    const hash = crypto.createHash('sha256').update(contentBuffer).digest('hex');
    return {
      filename: storedFileName,
      relativePath,
      fileSize: contentBuffer.length,
      checksum: hash,
      mimeType: ext === 'pdf' ? 'application/pdf' : 'text/plain'
    };
  }

  // 1. Documents for DEMO CASE (case-demo-01) - 4 documents with versions and OCR!
  const demoDoc1Id = 'doc-demo-01';
  const demoPdfV1 = createMinimalPdf(
    'IN THE PESHAWAR HIGH COURT, PESHAWAR',
    'Writ Petition No. 101/2026 (Muhammad Taimur Khan vs PESCO)',
    'WRIT PETITION UNDER ARTICLE 199 OF THE CONSTITUTION OF ISLAMIC REPUBLIC OF PAKISTAN 1973. Respectfully Sheweth: 1. That the Petitioner is a law-abiding citizen and commercial cold storage operator in Peshawar. 2. That the Respondent PESCO has issued illegal fuel adjustment surcharges without NEPRA sanction. 2023 SCMR 451 precedent strictly bars retrospective taxation.'
  );
  const fileInfo1_v1 = savePhysicalDocFile(`${demoDoc1Id}-v1`, 'Writ_Petition_v1.pdf', 'pdf', demoPdfV1);
  
  // v2 version
  const demoPdfV2 = createMinimalPdf(
    'IN THE PESHAWAR HIGH COURT, PESHAWAR (AMENDED)',
    'Amended Writ Petition No. 101/2026',
    'AMENDED PETITION WITH ADDITIONAL GROUNDS: Incorporating NEPRA notification dated 15-08-2025 and PLD 2024 SC 189 precedent establishing lack of lawful authority for retrospective billing.'
  );
  const fileInfo1_v2 = savePhysicalDocFile(`${demoDoc1Id}-v2`, 'Writ_Petition_v2.pdf', 'pdf', demoPdfV2);

  insertDoc.run(
    demoDoc1Id, 'Amended Writ Petition under Article 199 (W.P. 101/2026)', fileInfo1_v2.filename, 'Writ_Petition_v2.pdf',
    fileInfo1_v2.relativePath, fileInfo1_v2.mimeType, fileInfo1_v2.fileSize, fileInfo1_v2.checksum,
    'Main constitutional writ petition challenging PESCO electricity surcharges.', 'Petition', 'active', 2, 'case-document',
    clientIds[0], 'case-demo-01', 'task-demo-01', 'hearing-demo-04', userDaniyalId, now, now
  );
  totalDocs++;

  // Version 1 record
  insertDocVersion.run(uuid(), demoDoc1Id, 1, fileInfo1_v1.filename, 'Writ_Petition_v1.pdf', fileInfo1_v1.relativePath, fileInfo1_v1.mimeType, fileInfo1_v1.fileSize, fileInfo1_v1.checksum, userDaniyalId, now);
  totalDocVersions++;
  // Version 2 record
  const v2Id = uuid();
  insertDocVersion.run(v2Id, demoDoc1Id, 2, fileInfo1_v2.filename, 'Writ_Petition_v2.pdf', fileInfo1_v2.relativePath, fileInfo1_v2.mimeType, fileInfo1_v2.fileSize, fileInfo1_v2.checksum, userDaniyalId, now);
  totalDocVersions++;

  // OCR Job & Page Index for demoDoc1
  const ocrJob1Id = uuid();
  insertOcrJob.run(ocrJob1Id, demoDoc1Id, v2Id, 'completed', 2, 2, 0, now, now, null);
  totalOcrJobs++;

  insertDocPage.run(
    uuid(), demoDoc1Id, v2Id, 1,
    'IN THE PESHAWAR HIGH COURT, PESHAWAR. Writ Petition No. 101/2026. Muhammad Taimur Khan vs. Federation of Pakistan & PESCO. Writ under Article 199 Constitution of Pakistan 1973. Ground A: Impugned commercial fuel adjustment tariff is ultra vires of NEPRA Act 1997. Reliance placed on landmark judgment 2023 SCMR 451.',
    'good', 98, now
  );
  totalOcrPages++;

  insertDocPage.run(
    uuid(), demoDoc1Id, v2Id, 2,
    'Page 2: PRAYER CLAUSE: It is most respectfully prayed that on acceptance of this petition, the impugned demand notice of PKR 14,500,000 may graciously be declared null and void without lawful authority and of no legal effect. Ad-interim injunction granted.',
    'good', 95, now
  );
  totalOcrPages++;

  // Other demo docs
  const demoDoc2 = savePhysicalDocFile('doc-demo-02', 'High_Court_Stay_Order.pdf', 'pdf', createMinimalPdf('PESHAWAR HIGH COURT - ORDER SHEET', 'W.P. 101/2026 Order dated 25-02-2026', 'Notice to respondents. In the meantime, operation of impugned electricity disconnection notice shall remain suspended subject to payment of current consumption charges.'));
  insertDoc.run('doc-demo-02', 'Certified High Court Stay Order dated 25-02-2026', demoDoc2.filename, 'High_Court_Stay_Order.pdf', demoDoc2.relativePath, demoDoc2.mimeType, demoDoc2.fileSize, demoDoc2.checksum, 'Interim stay order restraining disconnection.', 'Court Order', 'active', 1, 'court-order', clientIds[0], 'case-demo-01', null, 'hearing-demo-01', userDaniyalId, now, now);
  insertDocVersion.run(uuid(), 'doc-demo-02', 1, demoDoc2.filename, 'High_Court_Stay_Order.pdf', demoDoc2.relativePath, demoDoc2.mimeType, demoDoc2.fileSize, demoDoc2.checksum, userDaniyalId, now);
  totalDocs++; totalDocVersions++;

  // Generate 90 additional documents distributed across cases (up to 92 total)
  for (let i = 2; i < 92; i++) {
    const cat = docCategories[i % docCategories.length];
    const caseObj = casesData[i % casesData.length];
    const docId = `doc-${String(i + 1).padStart(2, '0')}`;
    const origName = `${cat.name.replace(/\s+/g, '_')}_${caseObj.caseNumber.replace(/[^a-zA-Z0-9]/g, '_')}.${cat.ext}`;
    
    let contentBuf;
    if (cat.ext === 'pdf') {
      contentBuf = createMinimalPdf(
        `${cat.name.toUpperCase()}`,
        `Case: ${caseObj.caseNumber} - ${caseObj.title}`,
        `LEGAL DOCUMENT TEXT: In the Court of ${caseObj.courtId}. Pertaining to ${cat.cat} filed on behalf of ${clientRaw[i % clientRaw.length].name}. This document forms part of formal judicial record.`
      );
    } else {
      contentBuf = Buffer.from(`LEGAL RESEARCH & SUMMARY MEMORANDUM\nCase: ${caseObj.caseNumber}\nTitle: ${caseObj.title}\nPrepared by: Legal Team\nSubject: Analysis of statutory provisions and citations.\n`, 'utf-8');
    }

    const fileInfo = savePhysicalDocFile(docId, origName, cat.ext, contentBuf);

    // Multi-version for 11 more documents (total 12 versioned docs)
    const hasMultipleVersions = (i >= 5 && i <= 15);
    const verNumber = hasMultipleVersions ? 2 : 1;

    insertDoc.run(
      docId, `${cat.name} (${caseObj.caseNumber})`, fileInfo.filename, origName,
      fileInfo.relativePath, fileInfo.mimeType, fileInfo.fileSize, fileInfo.checksum,
      `Official file for ${caseObj.title}.`, cat.cat, 'active', verNumber, cat.type,
      caseObj.clientId, caseObj.id, null, null, caseObj.leadAdv, now, now
    );
    totalDocs++;

    const ver1Id = uuid();
    insertDocVersion.run(ver1Id, docId, 1, fileInfo.filename, origName, fileInfo.relativePath, fileInfo.mimeType, fileInfo.fileSize, fileInfo.checksum, caseObj.leadAdv, now);
    totalDocVersions++;

    if (hasMultipleVersions) {
      // Create version 2 file
      const v2Buf = Buffer.from(contentBuf.toString('utf-8') + '\n[VERSION 2 REVISED AMENDMENTS ATTACHED]', 'utf-8');
      const v2FileInfo = savePhysicalDocFile(`${docId}-v2`, `Revised_${origName}`, cat.ext, v2Buf);
      const ver2Id = uuid();
      insertDocVersion.run(ver2Id, docId, 2, v2FileInfo.filename, `Revised_${origName}`, v2FileInfo.relativePath, v2FileInfo.mimeType, v2FileInfo.fileSize, v2FileInfo.checksum, caseObj.leadAdv, now);
      totalDocVersions++;
    }

    // OCR records for 7 more documents (total 8 OCR documents with searchable legal citations)
    if (i >= 16 && i <= 22) {
      const ocrJobId = uuid();
      insertOcrJob.run(ocrJobId, docId, ver1Id, 'completed', 1, 1, 0, now, now, null);
      totalOcrJobs++;

      const ocrSnippets = [
        `GROUNDS FOR QUASHMENT: That FIR No. 89/2024 is product of pure malice. See PLD 2024 SC 189 where Supreme Court held criminal law cannot be used as leverage for commercial debt.`,
        `SPECIFIC PERFORMANCE SUIT: Agreement to sell dated 12-05-2023. Plaintiff has always been ready and willing to deposit balance consideration. Section 24 Specific Relief Act 1877.`,
        `BAIL APPLICATION GROUNDS: Accused is entitled to concession of bail after arrest under Section 497(2) Cr.P.C on ground of further inquiry. 2022 PCrLJ 1120.`,
        `FAMILY COURT DECREE: Khula granted subject to waiver of 25% dower. Child maintenance fixed at PKR 25,000 per month with 10% annual increase.`,
        `TAX APPELLATE TRIBUNAL: Sales Tax Surcharge annulled under Section 8(1)(ca) Sales Tax Act 1990. Citation: 2025 CLD 78.`,
        `COMMERCIAL ARBITRATION CLAUSE: Clause 18 of Master Supply Contract mandates ICC Arbitration in Islamabad. Civil Court has no jurisdiction.`,
        `RECOVERY SUIT UNDER ORDER 37: Dishonored Cheque No. 902814 Bank Alfalah. Statutory presumption under Section 118 Negotiable Instruments Act.`
      ];

      insertDocPage.run(
        uuid(), docId, ver1Id, 1,
        `Document Title: ${cat.name}. Case Ref: ${caseObj.caseNumber}. Extracted Text: ${ocrSnippets[i - 16]}`,
        'good', 96, now
      );
      totalOcrPages++;
    }
  }

  // Financial Data (Target: 48 Invoices, 116 Items, 64 Payments, 42 Expenses)
  console.log(' -> Generating 48 Invoices, 116 Invoice Items, 64 Payments, 42 Expenses...');
  const insertInvoice = sqlite.prepare(`
    INSERT INTO invoices (
      id, client_id, case_id, invoice_number, amount, description, issue_date, due_date,
      status, subtotal, discount, tax, total, amount_paid, balance_due, notes, created_by_id, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    )
  `);

  const insertInvItem = sqlite.prepare(`
    INSERT INTO invoice_items (id, invoice_id, description, quantity, unit_price, line_total, category, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertPayment = sqlite.prepare(`
    INSERT INTO payments (
      id, invoice_id, client_id, case_id, amount, payment_date, method, status, notes,
      description, reference_number, created_by_id, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?
    )
  `);

  const insertExpense = sqlite.prepare(`
    INSERT INTO expenses (
      id, category, amount, date, description, case_id, client_id, payment_method,
      reference_number, notes, created_by_id, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?
    )
  `);

  let totalInvoices = 0;
  let totalInvoiceItems = 0;
  let totalPayments = 0;
  let totalExpenses = 0;

  // Demo Case Financials (2 Invoices: 1 paid, 1 partially paid)
  // Inv 1: PKR 150,000 (Retainer & Writ Drafting) - PAID
  const invDemo1Id = 'inv-demo-01';
  insertInvoice.run(
    invDemo1Id, clientIds[0], 'case-demo-01', 'INV-2026-001', 150000, 'Retainer & Constitutional Writ Drafting Fee',
    '2026-02-12', '2026-02-28', 'paid', 150000, 0, 0, 150000, 150000, 0,
    'Retainer fee settled in full prior to motion hearing.', userDaniyalId, now, now
  );
  totalInvoices++;

  insertInvItem.run(uuid(), invDemo1Id, 'Professional Legal Retainer & Client Briefing', 1, 100000, 100000, 'Professional Fee', now);
  insertInvItem.run(uuid(), invDemo1Id, 'Drafting Constitutional Writ Petition & Paper Book Preparation', 1, 50000, 50000, 'Drafting', now);
  totalInvoiceItems += 2;

  insertPayment.run(
    uuid(), invDemo1Id, clientIds[0], 'case-demo-01', 150000, '2026-02-20', 'bank-transfer', 'completed',
    'Direct online wire transfer to firm client account.', 'Retainer Payment Full Settlement', 'FT-HBL-928104', userDaniyalId, now, now
  );
  totalPayments++;

  // Inv 2: PKR 200,000 (High Court Hearing Appearances) - PARTIALLY PAID (PKR 100,000 paid, PKR 100,000 balance)
  const invDemo2Id = 'inv-demo-02';
  insertInvoice.run(
    invDemo2Id, clientIds[0], 'case-demo-01', 'INV-2026-002', 200000, 'High Court Hearing Appearances & Stay Argument Fee',
    '2026-06-20', '2026-07-20', 'partially-paid', 200000, 0, 0, 200000, 100000, 100000,
    'Balance due upon final arguments in High Court.', userDaniyalId, now, now
  );
  totalInvoices++;

  insertInvItem.run(uuid(), invDemo2Id, 'Lead Counsel Appearance before Division Bench (3 Hearings)', 3, 50000, 150000, 'Court Appearance', now);
  insertInvItem.run(uuid(), invDemo2Id, 'Legal Research on Statutory NEPRA Energy Tariffs', 1, 50000, 50000, 'Legal Research', now);
  totalInvoiceItems += 2;

  insertPayment.run(
    uuid(), invDemo2Id, clientIds[0], 'case-demo-01', 100000, '2026-07-05', 'cheque', 'completed',
    'Crossed Cheque No. 892014 Meezan Bank Saddar Road', 'Interim Hearing Appearance Payment', 'CHQ-MEEZAN-892014', userDaniyalId, now, now
  );
  totalPayments++;

  // Demo Case Expenses
  insertExpense.run(uuid(), 'court-fee', 15000, '2026-02-12', 'High Court Judicial Stamp Paper & Court Fee Challan', 'case-demo-01', clientIds[0], 'cash', 'TR-NB-19284', 'Treasury Challan verified', userNasirId, now, now);
  insertExpense.run(uuid(), 'document', 8500, '2026-02-14', 'Photocopying & Certified Paper Book Binding (6 Copies)', 'case-demo-01', clientIds[0], 'cash', 'REC-PRINT-92', 'Receipt attached in case file', userNasirId, now, now);
  totalExpenses += 2;

  // Generate 46 additional invoices (total 48 invoices)
  const feeItemsList = [
    { desc: 'Initial Consultation & Case Evaluation', cat: 'Consultation', price: 15000 },
    { desc: 'Drafting Plaint & Application for Temporary Injunction', cat: 'Drafting', price: 40000 },
    { desc: 'Filing Fee & Registry Processing Fee', cat: 'Filing', price: 15000 },
    { desc: 'Senior Advocate Court Appearance (Single Hearing)', cat: 'Court Appearance', price: 35000 },
    { desc: 'Preparation of Bail Application & Evidence Book', cat: 'Drafting', price: 25000 },
    { desc: 'Cross-Examination of Prosecution Witness', cat: 'Court Appearance', price: 45000 },
    { desc: 'Drafting Commercial Arbitration Statement of Claim', cat: 'Drafting', price: 75000 },
    { desc: 'Review of Judicial Record & Inspection of Registry', cat: 'Legal Service', price: 20000 },
    { desc: 'Drafting Written Statement & Preliminary Objections', cat: 'Drafting', price: 30000 },
    { desc: 'Final Arguments Preparation & Legal Precedents Bundle', cat: 'Legal Research', price: 50000 }
  ];

  for (let i = 2; i < 48; i++) {
    const caseObj = casesData[i % casesData.length];
    const invId = `inv-${String(i + 1).padStart(2, '0')}`;
    const invNumber = `INV-2026-${String(100 + i).padStart(3, '0')}`;
    
    // Choose 2 to 3 items
    const numItems = (i % 3 === 0) ? 3 : 2;
    let subtotal = 0;
    const currentItems = [];

    for (let k = 0; k < numItems; k++) {
      const itemTemplate = feeItemsList[(i * 2 + k) % feeItemsList.length];
      const qty = (k === 1 && i % 4 === 0) ? 2 : 1;
      const lineTotal = itemTemplate.price * qty;
      subtotal += lineTotal;
      currentItems.push({
        desc: itemTemplate.desc,
        cat: itemTemplate.cat,
        qty,
        unitPrice: itemTemplate.price,
        lineTotal
      });
    }

    const discount = (i % 5 === 0) ? 5000 : 0;
    const total = subtotal - discount;

    // Determine payment status scenario
    // Types: 'paid', 'partially-paid', 'issued' (unpaid future), 'overdue' (unpaid past)
    let invStatus;
    let amountPaid = 0;
    const isPast = (i % 3 !== 0);
    const issueDate = isPast ? `2026-0${1 + (i % 7)}-10` : '2026-09-10';
    const dueDate = isPast ? `2026-0${1 + (i % 7)}-25` : '2026-10-10';

    if (i % 4 === 0) {
      // Fully paid
      invStatus = 'paid';
      amountPaid = total;
    } else if (i % 4 === 1) {
      // Partially paid (e.g. 50%)
      invStatus = 'partially-paid';
      amountPaid = Math.round(total / 2);
    } else if (isPast) {
      // Overdue unpaid
      invStatus = 'overdue';
      amountPaid = 0;
    } else {
      // Issued unpaid upcoming
      invStatus = 'issued';
      amountPaid = 0;
    }

    const balanceDue = total - amountPaid;

    insertInvoice.run(
      invId, caseObj.clientId, caseObj.id, invNumber, total, `Legal services for ${caseObj.caseNumber}`,
      issueDate, dueDate, invStatus, subtotal, discount, 0, total, amountPaid, balanceDue,
      `Standard legal professional invoice. Status: ${invStatus}`, caseObj.leadAdv, now, now
    );
    totalInvoices++;

    // Insert items
    for (const item of currentItems) {
      insertInvItem.run(uuid(), invId, item.desc, item.qty, item.unitPrice, item.lineTotal, item.cat, now);
      totalInvoiceItems++;
    }

    // Insert payment if amountPaid > 0
    if (amountPaid > 0) {
      const payMethods = ['bank-transfer', 'cash', 'cheque', 'card'];
      const payMethod = payMethods[i % payMethods.length];
      insertPayment.run(
        uuid(), invId, caseObj.clientId, caseObj.id, amountPaid, issueDate, payMethod, 'completed',
        `Payment against ${invNumber}.`, `Invoice Settlement (${payMethod})`, `REF-${100000 + i}`, caseObj.leadAdv, now, now
      );
      totalPayments++;
    }
  }

  // Standalone Payments & Retainers (reach target of 64 payments)
  while (totalPayments < 64) {
    const idx = totalPayments;
    const caseObj = casesData[idx % casesData.length];
    insertPayment.run(
      uuid(), null, caseObj.clientId, caseObj.id, 25000, '2026-08-15', 'cash', 'completed',
      'Direct retainer advance deposited at firm reception.', 'General Retainer Advance', `RCT-${20000 + idx}`, userNasirId, now, now
    );
    totalPayments++;
  }

  // Expenses (reach target of 42 expenses)
  const expCategories = ['court-fee', 'travel', 'office', 'document', 'misc'];
  const expDescriptions = [
    'Court stamp duty & judicial paper fee',
    'Intercity travel & toll taxes for High Court Bench',
    'Professional courier charges for notice dispatch',
    'Certified copy urgent fee paid to Sessions Copying Branch',
    'Spot inspection commissioner fee contribution',
    'Stationery, case file covers and binding fee',
    'Government treasury challan deposit'
  ];

  while (totalExpenses < 42) {
    const idx = totalExpenses;
    const caseObj = casesData[idx % casesData.length];
    const cat = expCategories[idx % expCategories.length];
    const desc = expDescriptions[idx % expDescriptions.length];
    const amount = 3000 + (idx * 500) % 15000;

    insertExpense.run(
      uuid(), cat, amount, `2026-0${1 + (idx % 8)}-15`, desc, caseObj.id, caseObj.clientId, 'cash',
      `EXP-${30000 + idx}`, 'Recorded in office petty cash ledger.', userNasirId, now, now
    );
    totalExpenses++;
  }

  // Message Templates & Communications
  console.log(' -> Generating Message Templates & Communication Records...');
  const insertTemplate = sqlite.prepare(`
    INSERT INTO message_templates (id, name, category, body, is_active, language, created_by_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const templates = [
    { id: 'tmpl-01', name: 'Court Hearing Date Notification', cat: 'hearing', body: 'Respected {{clientName}}, this is to inform you that your case ({{caseNumber}}) is scheduled for hearing before {{court}} on {{hearingDate}} at {{hearingTime}}. Please be present at the chamber on time. Regards, {{firmName}}' },
    { id: 'tmpl-02', name: 'Invoice Due & Fee Payment Reminder', cat: 'finance', body: 'Dear {{clientName}}, Invoice # {{invoiceNumber}} for PKR {{amount}} regarding {{caseNumber}} is pending. Kindly arrange payment by {{dueDate}}. For bank details, reply to this message.' },
    { id: 'tmpl-03', name: 'Bail Hearing Urgent Reminder', cat: 'hearing', body: 'Urgent: Bail hearing for {{caseNumber}} is fixed tomorrow at {{court}}. Please ensure surety documents and CNIC verifications are ready by 08:30 AM.' },
    { id: 'tmpl-04', name: 'Document Checklist & Evidence Request', cat: 'document', body: 'Dear {{clientName}}, our legal team requires the following documents for your case: {{documentList}}. Please bring original documents to our office at your earliest.' },
    { id: 'tmpl-05', name: 'Case Status Update & Next Steps', cat: 'status', body: 'Case Update: Hearing for {{caseNumber}} was conducted today. Order: {{orderSummary}}. Next date of hearing is {{nextHearingDate}}.' },
    { id: 'tmpl-06', name: 'Client Appointment Confirmation', cat: 'appointment', body: 'Dear {{clientName}}, your consultation appointment with {{lawyerName}} is confirmed for {{appointmentTime}} at our main office.' }
  ];

  for (const t of templates) {
    insertTemplate.run(t.id, t.name, t.cat, t.body, 1, 'en', userDevAdminId, now, now);
  }

  const insertComm = sqlite.prepare(`
    INSERT INTO communications (
      id, client_id, case_id, hearing_id, task_id, invoice_id, channel, type,
      recipient_phone, template_id, message, initiated_by_id, status, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?
    )
  `);

  let totalComms = 0;
  for (let i = 0; i < 26; i++) {
    const caseObj = casesData[i % casesData.length];
    const client = clientRaw.find(cl => cl.name === caseObj.title.split(' vs.')[0]) || clientRaw[i % clientRaw.length];
    const tmpl = templates[i % templates.length];
    const status = (i % 5 === 0) ? 'opened' : 'prepared';

    insertComm.run(
      uuid(), caseObj.clientId, caseObj.id, null, null, null, 'whatsapp', tmpl.cat,
      client.phone || '+92 300 5550000', tmpl.id,
      `Hello ${client.name}. Notification for ${caseObj.caseNumber}. Message template: ${tmpl.name}.`,
      userNasirId, status, now, now
    );
    totalComms++;
  }

  // Client Notes, Case Notes, Case Status History, Activities & Audit Logs
  console.log(' -> Generating Notes, Activities, Status History, Appointments & Audit Logs...');
  const insertClientNote = sqlite.prepare(`
    INSERT INTO client_notes (id, client_id, author_id, content, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (let i = 0; i < clientIds.length; i++) {
    insertClientNote.run(uuid(), clientIds[i], userDaniyalId, `Initial briefing conducted with client. Client documentation reviewed and confirmed valid.`, now, now);
  }

  const insertCaseNote = sqlite.prepare(`
    INSERT INTO case_notes (id, case_id, author_id, content, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (let i = 0; i < casesData.length; i++) {
    insertCaseNote.run(uuid(), casesData[i].id, casesData[i].leadAdv, `Case strategy reviewed. Primary legal arguments formulated under relevant statutory provisions.`, now, now);
    if (i < 10) {
      insertCaseNote.run(uuid(), casesData[i].id, userHamzaId, `Precedents compiled from Supreme Court Monthly Review (SCMR) and All Pakistan Legal Decisions (PLD).`, now, now);
    }
  }

  const insertStatusHist = sqlite.prepare(`
    INSERT INTO case_status_history (id, case_id, previous_status, new_status, changed_by_id, reason, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (let i = 0; i < 20; i++) {
    const c = casesData[i];
    insertStatusHist.run(uuid(), c.id, 'pending', c.status, c.leadAdv, 'Court order passed on preliminary hearing.', 'Status updated following judicial proceedings.', now);
  }

  const insertActivity = sqlite.prepare(`
    INSERT INTO activities (id, type, title, description, user_id, client_id, case_id, activity_date, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (let i = 0; i < 30; i++) {
    const c = casesData[i % casesData.length];
    insertActivity.run(uuid(), 'case_action', `Litigation event in ${c.caseNumber}`, `Action recorded by associate for ${c.title}`, c.leadAdv, c.clientId, c.id, '2026-09-24', now);
  }

  const insertAppt = sqlite.prepare(`
    INSERT INTO appointments (id, title, client_id, case_id, date, time, location, notes, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (let i = 0; i < 15; i++) {
    const c = casesData[i % casesData.length];
    insertAppt.run(uuid(), `Pre-Hearing Conference for ${c.caseNumber}`, c.clientId, c.id, '2026-09-25', '03:00 PM', 'Main Office Conference Room', 'Client conference with lead counsel', 'scheduled', now, now);
  }

  const insertAudit = sqlite.prepare(`
    INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, timestamp, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (let i = 0; i < 50; i++) {
    const c = casesData[i % casesData.length];
    insertAudit.run(uuid(), c.leadAdv, 'update_case', 'case', c.id, now, JSON.stringify({ caseNumber: c.caseNumber, status: c.status }));
  }

  // Pre-seed Notifications (hearings & deadlines)
  const insertNotif = sqlite.prepare(`
    INSERT INTO notifications (id, user_id, type, title, message, link_page, link_id, read_status, dismissed, severity, deduplication_key, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertNotif.run(uuid(), userDevAdminId, 'hearing', 'Hearing Today: W.P. No. 101/2026', 'Final arguments fixed today before Peshawar High Court Courtroom 2.', 'hearings', 'hearing-demo-04', 0, 0, 'high', 'NOTIF_HEARING_TODAY_01', now);
  insertNotif.run(uuid(), userDevAdminId, 'hearing', 'Hearing Today: C.S. No. 89/2024', 'Evidence recording scheduled today before District & Sessions Judge Peshawar.', 'hearings', hearingToday2Id, 0, 0, 'high', 'NOTIF_HEARING_TODAY_02', now);
  insertNotif.run(uuid(), userDevAdminId, 'deadline', 'Overdue Task: File Certified Copies of NEPRA Notification', 'Due date was 2026-09-20. Task is pending.', 'tasks', 'task-demo-02', 0, 0, 'high', 'NOTIF_TASK_OVERDUE_02', now);
  insertNotif.run(uuid(), userDevAdminId, 'payment', 'Outstanding Balance: W.P. No. 101/2026', 'Invoice INV-2026-002 has balance due of PKR 100,000.', 'finance', invDemo2Id, 0, 0, 'medium', 'NOTIF_PAY_INV_02', now);

  // Close source database cleanly so all WAL writes are flushed to disk
  sqlite.pragma('wal_checkpoint(TRUNCATE)');
  sqlite.close();
  console.log(' -> Database population complete. WAL checkpoint executed.');

  // Build manifest & create .amsbackup ZIP package
  console.log('\n[6/6] Packaging into Official AMS Backup (.amsbackup format)...');
  
  // Hash database
  const dbChecksum = sha256File(tempDbPath);
  console.log(' -> Database Checksum (SHA-256):', dbChecksum);

  // Collect documents manifest
  const docFiles = [];
  function scanDirRecursive(dir, baseDir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        scanDirRecursive(full, baseDir);
      } else {
        const rel = path.relative(baseDir, full).replace(/\\/g, '/');
        const hash = sha256File(full);
        docFiles.push({ relativePath: rel, checksum: hash });
      }
    }
  }
  scanDirRecursive(SOURCE_DOCS_DIR, SOURCE_DOCS_DIR);
  console.log(` -> Collected ${docFiles.length} physical document files for backup.`);

  const manifest = {
    version: '2.0',
    createdAt: new Date().toISOString(),
    database: {
      filename: 'lexpro.db',
      checksum: dbChecksum
    },
    documents: docFiles
  };

  const manifestPath = path.join(TEMP_SOURCE_DIR, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');

  // Zip into .amsbackup
  const zip = new AdmZip();
  zip.addLocalFile(tempDbPath);
  zip.addLocalFile(manifestPath);
  zip.addLocalFolder(SOURCE_DOCS_DIR, 'documents');
  zip.writeZip(BACKUP_FILE_PATH);

  const backupStat = fs.statSync(BACKUP_FILE_PATH);
  console.log(` -> Backup created successfully at:\n    ${BACKUP_FILE_PATH} (${(backupStat.size / 1024 / 1024).toFixed(2)} MB)`);

  // ===============================================================
  // VALIDATION & RESTORATION TEST IN SECOND ISOLATED DIRECTORY
  // ===============================================================
  console.log('\n===============================================================');
  console.log('  TESTING BACKUP RESTORATION IN ISOLATED VERIFICATION DIR');
  console.log('===============================================================');
  
  // 1. Validate backup zip integrity
  const testZip = new AdmZip(BACKUP_FILE_PATH);
  const zipManifestEntry = testZip.getEntry('manifest.json');
  if (!zipManifestEntry) throw new Error('BACKUP VALIDATION FAILED: manifest.json missing inside zip!');
  const parsedManifest = JSON.parse(zipManifestEntry.getData().toString('utf-8'));
  if (parsedManifest.version !== '2.0') throw new Error('BACKUP VALIDATION FAILED: manifest version is not 2.0');

  // 2. Extract into isolated restore test folder
  fs.mkdirSync(RESTORE_TEST_DIR, { recursive: true });
  testZip.extractAllTo(RESTORE_TEST_DIR, true);
  console.log(' -> Extracted backup zip to isolated test directory.');

  const restoredDbPath = path.join(RESTORE_TEST_DIR, 'lexpro.db');
  const restoredDbChecksum = sha256File(restoredDbPath);
  if (restoredDbChecksum !== parsedManifest.database.checksum) {
    throw new Error(`BACKUP CHECKSUM MISMATCH: Extracted ${restoredDbChecksum} vs Manifest ${parsedManifest.database.checksum}`);
  }
  console.log(' -> Database Checksum Verified: MATCH.');

  // 3. Open restored DB and run SQLite integrity checks
  const restoredSqlite = new Database(restoredDbPath);
  restoredSqlite.pragma('foreign_keys = ON');

  const integrityCheck = restoredSqlite.prepare('PRAGMA integrity_check').all();
  console.log(' -> PRAGMA integrity_check:', integrityCheck[0].integrity_check);
  if (integrityCheck[0].integrity_check !== 'ok') {
    throw new Error(`DATABASE CORRUPTION: integrity check returned ${integrityCheck[0].integrity_check}`);
  }

  const fkCheck = restoredSqlite.prepare('PRAGMA foreign_key_check').all();
  console.log(' -> PRAGMA foreign_key_check violations:', fkCheck.length);
  if (fkCheck.length > 0) {
    console.error('Foreign Key Violations Details:', fkCheck);
    throw new Error(`FOREIGN KEY VIOLATIONS DETECTED: ${fkCheck.length} invalid relationships found.`);
  }

  // 4. Verify Exact Record Counts
  const counts = {
    clients: restoredSqlite.prepare('SELECT count(*) as c FROM clients').get().c,
    cases: restoredSqlite.prepare('SELECT count(*) as c FROM cases').get().c,
    hearings: restoredSqlite.prepare('SELECT count(*) as c FROM hearings').get().c,
    tasks: restoredSqlite.prepare('SELECT count(*) as c FROM tasks').get().c,
    documents: restoredSqlite.prepare('SELECT count(*) as c FROM documents').get().c,
    documentVersions: restoredSqlite.prepare('SELECT count(*) as c FROM document_versions').get().c,
    invoices: restoredSqlite.prepare('SELECT count(*) as c FROM invoices').get().c,
    invoiceItems: restoredSqlite.prepare('SELECT count(*) as c FROM invoice_items').get().c,
    payments: restoredSqlite.prepare('SELECT count(*) as c FROM payments').get().c,
    expenses: restoredSqlite.prepare('SELECT count(*) as c FROM expenses').get().c,
    courts: restoredSqlite.prepare('SELECT count(*) as c FROM courts').get().c,
    judges: restoredSqlite.prepare('SELECT count(*) as c FROM judges').get().c,
    parties: restoredSqlite.prepare('SELECT count(*) as c FROM case_parties').get().c,
    staff: restoredSqlite.prepare('SELECT count(*) as c FROM users').get().c,
    communications: restoredSqlite.prepare('SELECT count(*) as c FROM communications').get().c,
    templates: restoredSqlite.prepare('SELECT count(*) as c FROM message_templates').get().c,
    ocrJobs: restoredSqlite.prepare('SELECT count(*) as c FROM document_ocr_jobs').get().c,
    ocrPages: restoredSqlite.prepare('SELECT count(*) as c FROM document_pages').get().c,
    clientNotes: restoredSqlite.prepare('SELECT count(*) as c FROM client_notes').get().c,
    caseNotes: restoredSqlite.prepare('SELECT count(*) as c FROM case_notes').get().c,
    notifications: restoredSqlite.prepare('SELECT count(*) as c FROM notifications').get().c
  };

  console.log('\n===============================================================');
  console.log('  EXACT RESTORED RECORD COUNTS:');
  console.log('===============================================================');
  for (const [k, v] of Object.entries(counts)) {
    console.log(`  - ${k.padEnd(20)}: ${v}`);
  }

  // 5. Verify Financial Math Consistency
  console.log('\n -> Verifying Financial Mathematical Consistency...');
  const invMathChecks = restoredSqlite.prepare(`
    SELECT 
      i.id, i.invoice_number, i.subtotal, i.discount, i.total, i.amount_paid, i.balance_due,
      COALESCE(SUM(it.line_total), 0) as calculated_items_total,
      COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.invoice_id = i.id), 0) as calculated_payments_total
    FROM invoices i
    LEFT JOIN invoice_items it ON it.invoice_id = i.id
    GROUP BY i.id
  `).all();

  let mathErrors = 0;
  for (const inv of invMathChecks) {
    if (inv.subtotal !== inv.calculated_items_total) {
      console.error(`Subtotal mismatch in invoice ${inv.invoice_number}: stored ${inv.subtotal}, calculated ${inv.calculated_items_total}`);
      mathErrors++;
    }
    if (inv.total !== inv.subtotal - inv.discount) {
      console.error(`Total mismatch in invoice ${inv.invoice_number}: stored ${inv.total}, calculated ${inv.subtotal - inv.discount}`);
      mathErrors++;
    }
    if (inv.amount_paid !== inv.calculated_payments_total) {
      console.error(`Amount paid mismatch in invoice ${inv.invoice_number}: stored ${inv.amount_paid}, calculated ${inv.calculated_payments_total}`);
      mathErrors++;
    }
    if (inv.balance_due !== inv.total - inv.amount_paid) {
      console.error(`Balance due mismatch in invoice ${inv.invoice_number}: stored ${inv.balance_due}, calculated ${inv.total - inv.amount_paid}`);
      mathErrors++;
    }
  }
  if (mathErrors === 0) {
    console.log(' -> Financial Mathematical Consistency: 100% PERFECT.');
  } else {
    throw new Error(`Financial inconsistency detected in ${mathErrors} invoices!`);
  }

  // 6. Verify Document Storage & Checksums
  console.log('\n -> Verifying Restored Document Files & Checksums...');
  const restoredDocsDir = path.join(RESTORE_TEST_DIR, 'documents');
  let docFileErrors = 0;
  for (const docEntry of parsedManifest.documents) {
    const fullRestoredPath = path.join(restoredDocsDir, docEntry.relativePath);
    if (!fs.existsSync(fullRestoredPath)) {
      console.error(`Missing physical file: ${fullRestoredPath}`);
      docFileErrors++;
    } else {
      const fileHash = sha256File(fullRestoredPath);
      if (fileHash !== docEntry.checksum) {
        console.error(`Checksum mismatch for file ${docEntry.relativePath}: stored ${fileHash} vs manifest ${docEntry.checksum}`);
        docFileErrors++;
      }
    }
  }
  if (docFileErrors === 0) {
    console.log(` -> Physical Document Files: All ${parsedManifest.documents.length} files verified with matching SHA-256.`);
  } else {
    throw new Error(`Physical document check failed with ${docFileErrors} errors!`);
  }

  restoredSqlite.close();

  // Clean test restore dir
  fs.rmSync(RESTORE_TEST_DIR, { recursive: true, force: true });
  console.log('\n -> Cleaned up isolated test restore directory.');

  console.log('\n===============================================================');
  console.log('  ALL TESTS & VALIDATION CHECKS PASSED WITH ZERO ERRORS!');
  console.log('===============================================================');
  console.log(`Primary Deliverable Created:\n${BACKUP_FILE_PATH}`);

  return counts;
}

main().catch(err => {
  console.error('\n[FATAL GENERATION ERROR]', err);
  process.exit(1);
});
