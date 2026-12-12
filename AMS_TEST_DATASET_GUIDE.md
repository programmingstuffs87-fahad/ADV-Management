# Advocate Management System (AMS) — Manual Acceptance Testing Guide
## Test Dataset: 40 Clients & 40 Cases (`.amsbackup`)

This guide provides instructions and test scenarios to manually stress-test the complete **Advocate Management System (AMS)** desktop application using the generated realistic Pakistani legal practice dataset.

---

## 1. Quick Restoration Instructions

To restore this dataset into your running AMS application:

1. Launch **Advocate Management System**.
2. Navigate to **Backup / Restore** (via left sidebar or **Settings → Backup & Restore**).
3. Click **Restore Backup** (or **Select Backup File**).
4. Browse to and select:
   ```
   C:\Users\Pc\Downloads\ADV Manager\test-dataset\AdvocateManagementSystem_TestDataset_40Clients_40Cases.amsbackup
   ```
5. Confirm the restore prompt.
6. The system will:
   - Create an automatic safety snapshot of your current state.
   - Safely replace the local database and documents with the test dataset.
   - Automatically restart AMS into the freshly loaded dataset.

---

## 2. Expected Dataset Record Counts

| Entity | Record Count | Notes |
|---|---|---|
| **Clients** | **40** | 25 Individual, 8 Corporate, 7 Mixed / Trusts across 12 Pakistani cities |
| **Cases** | **40** | Constitutional (6), Civil (10), Criminal (8), Property (6), Family (4), Corporate (4), Tax (2) |
| **Hearings** | **78** | 2 Today (`2026-09-24`), 44 Past completed/adjourned, 32 Future scheduled |
| **Tasks & Deadlines** | **82** | 16 Overdue, 6 Due Today, 38 Upcoming, 22 Completed |
| **Documents** | **92** | Physical files verified with SHA-256; Petitions, Plaints, Orders, Agreements |
| **Document Versions** | **104** | 12 documents with multiple version chains (v1, v2) |
| **OCR Jobs & Pages** | **8 Jobs / 9 Pages** | Full page-level text extraction with Pakistani legal citations |
| **Invoices** | **48** | Paid (12), Partially Paid (12), Overdue (16), Issued (8) |
| **Invoice Line Items** | **111** | Professional fees, drafting, court appearances, research |
| **Payments** | **64** | Cash, Bank Wire, Cheque, Card with reference numbers |
| **Expenses** | **42** | Court fees, travel, copying, stamp duty, petty cash |
| **Courts** | **11** | High Courts (Peshawar, Islamabad, Lahore), Sessions, Civil, Family, Banking, Consumer |
| **Judges** | **10** | High Court Justices, Sessions Judges, Senior Civil Judges, Banking Judge |
| **Case Parties** | **102** | Petitioners, Respondents, Complainants, Accused, Proforma parties |
| **Firm Staff** | **7** | Principal Advocate, Senior Partner, Associates, Researcher, Clerk |
| **Communications** | **26** | WhatsApp & SMS logs with prepared/opened statuses |
| **Message Templates**| **6** | Hearing alert, fee reminder, bail reminder, document request, status |

---

## 3. Primary Demo Case for Comprehensive Testing

To test all connected modules in one place, open the flagship case:

- **Case Number:** `TEST-CASE-0001 (W.P. No. 101/2026)`
- **Title:** `Muhammad Taimur Khan vs. Federation of Pakistan & PESCO`
- **Client:** `Muhammad Taimur Khan` (CL-1001)
- **Court:** `Peshawar High Court, Peshawar` (Courtroom 2, Division Bench)
- **Judge:** `Justice Tariq Mansoor`
- **Lead Counsel:** `Barrister Daniyal Khan`
- **Case Type:** `Constitutional` (Writ Petition)
- **Status / Priority:** `Active` / `Urgent`

### What to inspect in this case:
1. **Case Parties Tab (4 Parties):**
   - Petitioner: *Muhammad Taimur Khan* (Primary Client)
   - Respondent No. 1: *Peshawar Electric Supply Company (PESCO)*
   - Proforma Respondent No. 2: *National Electric Power Regulatory Authority (NEPRA)*
   - Principal Respondent No. 3: *Chief Executive Officer, PESCO Head Office*
2. **Hearings Tab (5 Hearings):**
   - Past completed hearing on `2026-02-25` (Interim stay granted)
   - Past completed hearing on `2026-04-10` (Parawise comments filed)
   - Past adjourned hearing on `2026-06-18` (Includes rescheduled hearing history)
   - **TODAY's Hearing (`2026-09-24` at 09:30 AM)**: Final arguments fixed before Division Bench
   - Future hearing scheduled on `2026-10-15`
3. **Tasks Tab (4 Tasks):**
   - Overdue Task: *File Certified Copies of NEPRA Notification 2025* (Due: 2026-09-20)
   - Due Today Task: *Appear in Peshawar High Court Courtroom 2 for Bail Arguments* (Due: 2026-09-24)
   - Upcoming Task: *Client Consultation on Post-Hearing Order* (Due: 2026-09-28)
   - Completed Task: *Prepare Comprehensive Written Arguments* (Completed 2026-09-18)
4. **Documents Tab (4 Documents):**
   - *Amended Writ Petition under Article 199 (W.P. 101/2026)* — Has **Version 1** and **Version 2**. Both physical files exist and can be previewed/opened.
   - *Certified High Court Stay Order dated 25-02-2026*
   - Contains indexed OCR pages for search testing!
5. **Financials Tab (2 Invoices):**
   - `INV-2026-001`: Total PKR 150,000 (Paid in full via Bank Wire `FT-HBL-928104`)
   - `INV-2026-002`: Total PKR 200,000 (Partially Paid: PKR 100,000 paid via Cheque `CHQ-MEEZAN-892014`, Balance Due: PKR 100,000)
   - Case Expenses: PKR 15,000 (Treasury Court Fee) + PKR 8,500 (Paper Book Binding)
6. **Case Timeline Tab:**
   - Displays real chronologically interleaved hearings, filings, tasks, invoices, payments, notes, and communications.

---

## 4. Key Manual Test Scenarios

### Scenario A: Dashboard Verification
1. Open **Dashboard**.
2. Verify **Hearings Today**: Displays `2` hearings (`W.P. No. 101/2026` and `C.S. No. 89/2024`).
3. Verify **Tasks Due Today**: Displays `6` tasks due on `2026-09-24`.
4. Verify **Overdue Tasks**: Displays `16` tasks overdue prior to today.
5. Verify **Active Cases**: Displays `22` active cases.
6. Verify **Outstanding Fees**: Correctly calculates total unpaid balance from open invoices.
7. Verify **Recent Activity Feed**: Contains live audit logs, newly added hearings, and documents.

### Scenario B: Global Search Testing
Press `Ctrl+K` or use the top search bar to test exact search hits across modules:

| Search Term | Target Module | Expected Result |
|---|---|---|
| `Taimur` | Clients / Cases | Finds Muhammad Taimur Khan & W.P. 101/2026 |
| `101/2026` | Cases / Documents | Jumps directly to Demo Case |
| `2023 SCMR 451` | OCR / Documents | Finds OCR page 1 citing Supreme Court ruling on electricity surcharges |
| `Sur Qamar` | Cases / Property | Finds Sardar Zahidullah Afridi mineral lease dispute |
| `PESCO` | Case Parties / Cases | Finds PESCO litigation records |
| `Shahzaib` | Staff / Cases | Finds Advocate Shahzaib Afridi & criminal defense matters |
| `INV-2026-002` | Invoices / Finance | Finds the partially paid invoice |
| `Mardan` | Courts / Clients | Lists Mardan District Courts and local clients |
| `Zubaida` | Clients | Finds Family Court client Zubaida Bibi |

### Scenario C: Document Versioning & OCR
1. Go to **Documents** or open `case-demo-01` Documents tab.
2. Select **Amended Writ Petition under Article 199**.
3. Click **Version History**:
   - Verify Version 1 (`Writ_Petition_v1.pdf`) and Version 2 (`Writ_Petition_v2.pdf`) are listed.
   - Click to open or view Version 1 and Version 2 — both physical files are valid and load.
4. Test OCR Deep Search:
   - Search `PLD 2024 SC 189` in Global Search.
   - Click the result — jumps directly to the matching document page with text snippet.

### Scenario D: Financial Workflow Testing
1. Navigate to **Finance → Invoices**.
2. Find `INV-2026-002` (Balance: PKR 100,000).
3. Click **Record Payment**:
   - Enter Amount: `100000`
   - Method: `bank-transfer`
   - Ref: `FT-TEST-FINAL-PAY`
4. Confirm payment:
   - Verify invoice status automatically updates from `partially-paid` to **`paid`**.
   - Verify balance due becomes `PKR 0`.
   - Verify payment appears on the client's financial ledger and case timeline.

### Scenario E: WhatsApp & Communications Center
1. Open **Communications** (or click "Send WhatsApp" on Client Profile for Muhammad Taimur Khan).
2. Select template: `Court Hearing Date Notification`.
3. Verify variable replacement:
   - `{{clientName}}` replaced with `Muhammad Taimur Khan`
   - `{{caseNumber}}` replaced with `TEST-CASE-0001 (W.P. No. 101/2026)`
   - Phone pre-filled with `+92 300 5928101`
4. Verify communication history logs the prepared communication record.

### Scenario F: Edge-Case Records Validation
- **Long Name:** Client `CL-1007` — *Malikzada Sardar Muhammad Aurangzeb Khan Khattak Al-Hussaini* (renders cleanly without UI clipping).
- **Urdu / Unicode Name:** Client `CL-1008` — *Chaudhry Ghulam Murtaza (چوہدری غلام مرتضیٰ)* (UTF-8 encoding preserved).
- **Missing Optional Email:** Client `CL-1010` — *Naseem Gul Momand* (phone-only contact; no crashes).
- **Archived Profile:** Client `CL-1025` — *Syed Kazim Raza Naqvi (Archived)* (status: `archived`).
- **Won Case:** Case `case-10` — *C.S. No. 210/2023 (Won)* (status: `won`, disposal date, outcome description).
- **Case with Zero Hearings:** Case `case-40` — *Drafting Petition for Probate of Registered Will (Draft)* (status: `draft`, 0 hearings).
