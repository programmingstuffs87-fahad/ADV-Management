# Advocate Management System (AMS) — Test Dataset Manifest
## 40 Clients & 40 Cases Complete Record Inventory

- **Backup Deliverable File:** `test-dataset/AdvocateManagementSystem_TestDataset_40Clients_40Cases.amsbackup`
- **File Format:** Official AMS Backup (ZIP containing `lexpro.db`, `manifest.json`, and `documents/` folder)
- **Manifest Version:** `2.0`
- **Database File SHA-256 Checksum:** `979730df01075bdcb32d86672e5ab909983618d36e92a979c92f46812f37b08e`
- **Total Physical Document Files Included:** `104` files (All SHA-256 verified)
- **Foreign Key Check Violations:** `0` (Zero violations across all 35 tables)
- **SQLite Database Integrity:** `ok` (`PRAGMA integrity_check` passed)

---

## 1. Summary Record Counts

| Database Table | Entity Name | Final Count | Status |
|---|---|---|---|
| `clients` | Clients | **40** | ✅ 25 Individual, 8 Corporate, 7 Mixed |
| `cases` | Legal Cases | **40** | ✅ 7 Practice Areas, 10 Courts |
| `hearings` | Hearings & Court Calendar | **78** | ✅ Past, Today (2), Future |
| `tasks` | Tasks & Deadlines | **82** | ✅ Overdue (16), Today (6), Upcoming (38), Completed (22) |
| `documents` | Documents | **92** | ✅ 100% Physical Files on Disk |
| `document_versions`| Document Version Records | **104** | ✅ 12 Multi-Versioned Documents |
| `document_ocr_jobs`| OCR Processing Jobs | **8** | ✅ Completed status |
| `document_pages` | OCR Extracted Pages | **9** | ✅ Searchable Pakistani Legal Precedents |
| `invoices` | Financial Invoices | **48** | ✅ Paid, Partially Paid, Overdue, Issued |
| `invoice_items` | Invoice Line Items | **111** | ✅ Itemized Professional Services |
| `payments` | Client Payments | **64** | ✅ Bank Wire, Cash, Cheque, Card |
| `expenses` | Case / Practice Expenses | **42** | ✅ Court Fees, Travel, Copying, Stamps |
| `courts` | Courts Master Records | **11** | ✅ High Courts, Sessions, Civil, Family, Banking, Consumer |
| `judges` | Judges Master Records | **10** | ✅ Justices, District Judges, Civil Judges |
| `case_parties` | Case Parties | **102** | ✅ Petitioners, Respondents, Accused, Proforma |
| `users` | Staff / Users | **7** | ✅ Senior Partners, Associates, Researcher, Clerk |
| `roles` | Staff Roles | **5** | ✅ Admin, Senior Partner, Associate, Junior, Clerk |
| `message_templates`| WhatsApp / SMS Templates | **6** | ✅ Active templates |
| `communications` | Communication History Logs | **26** | ✅ Prepared & Opened |
| `client_notes` | Client Profile Notes | **40** | ✅ Initial consultation briefings |
| `case_notes` | Case File Notes | **50** | ✅ Legal strategies & precedent citations |
| `case_status_history`| Status Audit Trail | **20** | ✅ Recorded status transitions |
| `hearing_history` | Rescheduled Hearing Audit | **1** | ✅ Rescheduled hearing tracking |
| `task_deadline_history`| Rescheduled Deadline Audit | **1** | ✅ Deadline extension tracking |
| `appointments` | Scheduled Appointments | **15** | ✅ Client conferences |
| `activities` | Timeline Activities | **30** | ✅ Case event logs |
| `audit_logs` | System Audit Trail | **50** | ✅ Timestamped audit logs |
| `notifications` | System Notifications | **4** | ✅ Active hearing & deadline alerts |

---

## 2. Complete Inventory of All 40 Clients

| Client ID | Number | Name | Type | City / Province | Phone | CNIC |
|---|---|---|---|---|---|---|
| `client-01` | CL-1001 | Muhammad Taimur Khan | Individual | Peshawar, KP | +92 300 5928101 | 17301-8392104-1 |
| `client-02` | CL-1002 | Sardar Zahidullah Afridi | Individual | Kohat, KP | +92 333 9128374 | 21201-1928475-3 |
| `client-03` | CL-1003 | Syeda Fatima Zahra Bukhari | Individual | Peshawar, KP | +92 345 9018273 | 17301-4492819-2 |
| `client-04` | CL-1004 | Haji Abdul Qayyum Shinwari | Individual | Landi Kotal, KP | +92 301 8291029 | 17101-7729104-7 |
| `client-05` | CL-1005 | Dr. Tariq Jamil Khattak | Individual | Nowshera, KP | +92 313 9482910 | 14301-5529183-5 |
| `client-06` | CL-1006 | Begum Perveen Akhtar | Individual | Rawalpindi, Punjab | +92 334 5192834 | 37405-1829401-4 |
| `client-07` | CL-1007 | Malikzada Sardar Muhammad Aurangzeb Khan Khattak Al-Hussaini | Individual | Karak, KP | +92 300 8192847 | 14201-9928172-1 |
| `client-08` | CL-1008 | Chaudhry Ghulam Murtaza (چوہدری غلام مرتضیٰ) | Individual | Lahore, Punjab | +92 321 4492817 | 38403-2918274-9 |
| `client-09` | CL-1009 | Engr. Haroon Rasheed Bacha | Individual | Mardan, KP | +92 346 9821039 | 16101-3829104-5 |
| `client-10` | CL-1010 | Naseem Gul Momand (No Email) | Individual | Charsadda, KP | +92 302 9182736 | 17301-9018294-7 |
| `client-11` | CL-1011 | Zubaida Bibi | Individual | Swabi, KP | +92 335 9182730 | 17201-6628194-6 |
| `client-12` | CL-1012 | Usman Ghani Mohmand | Individual | Peshawar, KP | +92 300 9018273 | 17301-1192837-3 |
| `client-13` | CL-1013 | Farhan Ali Qureshi | Individual | Islamabad, ICT | +92 314 5592817 | 37405-8829104-1 |
| `client-14` | CL-1014 | Mian Gul Badshah | Individual | Mansehra, KP | +92 300 5719283 | 15302-3928174-5 |
| `client-15` | CL-1015 | Dr. Humaira Khalid | Individual | Peshawar, KP | +92 333 9283746 | 17301-5518294-8 |
| `client-16` | CL-1016 | Kamran Inayat Khan | Individual | Islamabad, ICT | +92 300 8592810 | 11101-4492817-3 |
| `client-17` | CL-1017 | Bilquis Bano Begum | Individual | Karachi, Sindh | +92 322 2291827 | 42101-7729183-2 |
| `client-18` | CL-1018 | Irfanullah Marwat | Individual | Lakki Marwat, KP | +92 333 9028192 | 11201-9018274-1 |
| `client-19` | CL-1019 | Shazia Noreen Abbasi | Individual | Abbottabad, KP | +92 345 9281048 | 13101-3829104-6 |
| `client-20` | CL-1020 | Haji Naimatullah Jan | Individual | Peshawar, KP | +92 301 9283741 | 17301-2291847-5 |
| `client-21` | CL-1021 | Amjad Iqbal Swati | Individual | Naran / Mansehra, KP | +92 334 9182739 | 13501-8829104-3 |
| `client-22` | CL-1022 | Fozia Shaheen Malik | Individual | Mardan, KP | +92 346 9182734 | 16101-9018273-2 |
| `client-23` | CL-1023 | Javed Akhtar Bangash | Individual | Kohat, KP | +92 321 9018274 | 14101-7729104-9 |
| `client-24` | CL-1024 | Muhammad Bilal Yousafzai | Individual | Swabi, KP | +92 300 9382710 | 16202-3928174-7 |
| `client-25` | CL-1025 | Syed Kazim Raza Naqvi | Individual (Archived) | Peshawar, KP | +92 333 9182749 | 17301-6628104-1 |
| `client-26` | CL-2001 | Khyber Frontier Logistics (Pvt) Ltd | Corporate | Peshawar, KP | +92 91 5829100 | 0019284-0 |
| `client-27` | CL-2002 | Pak-Afghan Petroleum Traders LLC | Corporate | Islamabad, ICT | +92 51 2891024 | 0028194-1 |
| `client-28` | CL-2003 | Sarhad Agricultural Cooperative Society | Corporate | Charsadda, KP | +92 91 6519283 | 0039182-5 |
| `client-29` | CL-2004 | Margalla Mineral Water Industries Ltd | Corporate | Hattar, KP | +92 995 617281 | 0048192-3 |
| `client-30` | CL-2005 | Northern Engineering & Construction JV | Corporate | Islamabad, ICT | +92 51 2289104 | 0059182-9 |
| `client-31` | CL-2006 | Peshawar Textiles Spinning Mills | Corporate | Peshawar, KP | +92 91 5819284 | 0068192-4 |
| `client-32` | CL-2007 | Abaseen Tech Solutions (SMC-Pvt) Ltd | Corporate | Peshawar, KP | +92 91 5701928 | 0071928-2 |
| `client-33` | CL-2008 | Koh-e-Suleman Mining Enterprises | Corporate | Kohat, KP | +92 922 519284 | 0082918-7 |
| `client-34` | CL-3001 | Haji Noor Muhammad & Sons Partnership | Mixed / AOP | Mardan, KP | +92 937 862910 | 0091827-6 |
| `client-35` | CL-3002 | Al-Haq Educational & Welfare Trust | Mixed / Trust | Nowshera, KP | +92 923 612849 | 0102918-4 |
| `client-36` | CL-3003 | Khyber Ghee Mills Workers Union CBA | Mixed / Union | Peshawar, KP | +92 300 9182755 | 0119284-8 |
| `client-37` | CL-3004 | Peshawar Cantonment Traders Association | Mixed / Trade Body | Peshawar, KP | +92 91 5289104 | 0128194-3 |
| `client-38` | CL-3005 | Syed Estate Property Developers AOP | Mixed / AOP | Islamabad, ICT | +92 51 2291824 | 0139182-1 |
| `client-39` | CL-3006 | Anjuman-e-Kashtkaran Charsadda | Mixed / Association | Charsadda, KP | +92 91 6529184 | 0148192-5 |
| `client-40` | CL-3007 | Frontier Medical Diagnostics Laboratory | Mixed / Healthcare | Peshawar, KP | +92 91 5849102 | 0159182-0 |

---

## 3. Selected Key Cases from the 40 Cases

| Case ID | Case Number | Case Title | Area | Court | Priority | Status |
|---|---|---|---|---|---|---|
| `case-demo-01` | **TEST-CASE-0001 (W.P. No. 101/2026)** | Muhammad Taimur Khan vs. Federation of Pakistan & PESCO | Constitutional | Peshawar High Court | Urgent | **Active (Hearing Today)** |
| `case-02` | `C.S. No. 89/2024` | Sardar Zahidullah Afridi vs. Malik Noor Badshah | Property | Sessions Court Peshawar | High | **Active (Hearing Today)** |
| `case-03` | `B.A. No. 782/2026` | Haji Abdul Qayyum Shinwari vs. The State & FIA | Criminal | Peshawar High Court | Urgent | **Active (Pre-Arrest Bail)** |
| `case-04` | `G.P. No. 34/2025` | Syeda Fatima Zahra vs. Syed Moazzam Ali Shah | Family | Family Court Peshawar | High | **Adjourned (Custody)** |
| `case-05` | `B.O.S. No. 14/2024` | National Bank of Pakistan vs. Khyber Frontier Logistics | Corporate | Banking Court KP | High | **Active (Recovery Suit)** |
| `case-06` | `W.P. No. 1892/2025` | Dr. Tariq Jamil Khattak vs. Secretary Health KP | Constitutional | Peshawar High Court | Medium | **Pending (Seniority)** |
| `case-07` | `C.A. No. 51/2025` | Begum Perveen Akhtar vs. Mirza Tariq Baig | Property | District Court Islamabad | Medium | **Active (Partition Appeal)** |
| `case-08` | `Cr.A. No. 420/2024` | Sardar Aurangzeb Khan vs. The State & Complainant | Criminal | Peshawar High Court | Urgent | **Active (Murder Appeal)** |
| `case-09` | `T.R. No. 19/2024` | Peshawar Textiles Spinning Mills vs. Commissioner IR | Tax | Peshawar High Court | Medium | **Reserved (Sales Tax)** |
| `case-10` | `C.S. No. 210/2023 (Won)`| Chaudhry Ghulam Murtaza vs. Prime Flour Mills Ltd | Civil | Civil Court Peshawar | Low | **Won (Decreed in Full)** |
| `case-40` | `Case No. 140/2024` | Frontier Medical vs. Drafting Petition for Probate | Civil | Sessions Court Peshawar | Medium | **Draft (0 Hearings)** |

---

## 4. Master Courts & Judges Reference

### Courts
1. `court-phc`: Peshawar High Court, Peshawar (Khyber Road, Peshawar Cantonment)
2. `court-ihc`: Islamabad High Court, Islamabad (Constitution Avenue, Islamabad)
3. `court-lhc`: Lahore High Court, Lahore (Mall Road, Lahore)
4. `court-sessions-pesh`: District & Sessions Courts, Peshawar
5. `court-civil-pesh`: Civil Court, Peshawar (Judicial Complex)
6. `court-family-pesh`: Family Court, Peshawar
7. `court-dist-mardan`: District Courts, Mardan
8. `court-dist-swabi`: District Courts, Swabi (Shahmansoor Complex)
9. `court-dist-isb`: District & Sessions Court, Islamabad (F-8 Markaz)
10. `court-banking-kp`: Special Banking Court No. 1, KP (Federal Judicial Complex)
11. `court-consumer-pesh`: District Consumer Court, Peshawar (Shami Road)

### Judges
1. `judge-tariq`: Justice Tariq Mansoor (Honourable Justice — PHC)
2. `judge-ayesha`: Justice Ayesha Rehman (Honourable Justice — PHC)
3. `judge-bilal`: Justice Bilal Haider Minhas (Honourable Justice — IHC)
4. `judge-farooq`: Justice Farooq Ahmad Qureshi (Honourable Justice — LHC)
5. `judge-khalid`: Judge Muhammad Khalid Sethi (District & Sessions Judge — Peshawar)
6. `judge-nargis`: Judge Nargis Sultana (Senior Civil Judge / Family Judge — Peshawar)
7. `judge-rashid`: Judge Rashid Mehmood Khan (Additional District Judge — Mardan)
8. `judge-zahid`: Judge Zahid Hussain Bangash (Civil Judge / Magistrate — Peshawar)
9. `judge-shahbaz`: Judge Shahbaz Gul Khattak (Presiding Officer Banking Court — KP)
10. `judge-kamran`: Judge Kamran Rafiq Shinwari (Senior Civil Judge — Swabi)
