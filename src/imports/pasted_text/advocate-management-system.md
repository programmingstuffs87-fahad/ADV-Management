# ADVOCATE MANAGEMENT SYSTEM

## Complete Interactive Frontend Prototype

Design and build a complete, highly polished, interactive frontend prototype for a modern **Advocate / Law Firm Management System**.

This is a **prototype for a client presentation**, not a production backend application.

There must be:

* No real backend
* No real database
* No authentication server
* No external API dependency
* No real payment processing
* No real AI API

Use realistic mock data and frontend state so the entire prototype feels functional and can be demonstrated live to an advocate.

The goal is to show the advocate exactly how the final software could look and work.

---

# 1. PRODUCT CONCEPT

Create a professional legal practice management platform that allows an advocate or law firm to manage:

* Clients
* Cases
* Courts
* Judges
* Hearings
* Case documents
* Legal notes
* Tasks
* Deadlines
* Appointments
* Fees
* Expenses
* Staff
* Reports
* Notifications
* Legal document templates
* AI-assisted legal work
* Case search
* Document search
* Activity history
* Dashboard analytics

The software should feel suitable for a serious Pakistani advocate or law firm.

Use realistic Pakistani legal data in the prototype.

Example names:

* Muhammad Ahmed
* Ali Khan
* Fatima Bibi
* Usman Shah
* Sara Khan

Use realistic courts such as:

* Peshawar High Court
* District & Sessions Court Peshawar
* Civil Court Peshawar
* Family Court Peshawar
* Additional District & Sessions Court

Use realistic case numbers, hearing dates, client information and legal documents.

---

# 2. DESIGN DIRECTION

Create a premium professional SaaS interface.

Visual style:

* Deep navy / charcoal interface
* White and soft gray surfaces
* Subtle blue accent
* Small amount of violet accent where appropriate
* Clean typography
* Excellent spacing
* Thin borders
* Soft shadows
* Subtle gradients
* Rounded corners, but not excessive
* Professional data tables
* Clear visual hierarchy
* Minimal visual noise

The interface should feel like a serious professional product used by lawyers.

Do NOT make it look like:

* A generic CRM
* A banking dashboard
* A gaming interface
* A flashy AI product
* A cryptocurrency dashboard

Avoid excessive gradients, neon effects, glowing elements and decorative graphics.

Focus on clarity, trust and usability.

---

# 3. APPLICATION STRUCTURE

Create a desktop-first application.

Main layout:

LEFT SIDEBAR

* Dashboard
* Clients
* Cases
* Hearings
* Calendar
* Documents
* Tasks
* Finance
* AI Assistant
* Reports
* Team
* Settings

TOP BAR

* Global search
* Quick Add button
* Notifications
* Help
* User profile

MAIN CONTENT

* Page title
* Breadcrumbs
* Page actions
* Main content

The sidebar should be collapsible.

Add tooltips when collapsed.

---

# 4. DASHBOARD

Create a highly polished advocate dashboard.

Header:

"Good morning, Advocate Ahmed"

Subtitle:

"Here is what needs your attention today."

Show summary cards:

* Active Cases
* Today's Hearings
* Upcoming Hearings
* Pending Tasks
* Outstanding Fees
* Active Clients

Example:

Active Cases
128

Today's Hearings
7

Pending Tasks
18

Outstanding Fees
PKR 450,000

Then create:

## Today's Hearings

A timeline/table showing:

09:30 AM
Case #2024-145
Muhammad Ahmed vs. State
Peshawar High Court
Courtroom 3

11:00 AM
Case #2025-087
Ali Khan vs. ABC Ltd.
District Court Peshawar

02:30 PM
Case #2025-112
Fatima Bibi vs. Ahmed Khan
Family Court

Each item should be clickable.

---

## Upcoming Deadlines

Show:

* Filing deadline
* Document submission
* Client follow-up
* Court appearance
* Payment due

Use priority indicators.

---

## Recent Activity

Examples:

"New document uploaded to Case #2025-087"

"Payment received from Muhammad Ahmed"

"Hearing date updated"

"New client added"

---

## Case Overview Chart

Show active cases by status:

* Active
* Pending
* Won
* Closed
* Adjourned

Also show cases by type:

* Criminal
* Civil
* Family
* Corporate
* Constitutional
* Property
* Tax

---

# 5. GLOBAL SEARCH

Create a powerful global search experience.

Search anything:

* Client
* Case number
* CNIC
* Court
* Judge
* Opposing party
* Document
* Case type
* Phone number

When the user clicks search:

Open a command-style search overlay.

Example:

Search:
"Ahmed"

Results:

CLIENT
Muhammad Ahmed

CASE
2025-087 - Muhammad Ahmed vs State

DOCUMENT
Bail Application - Ahmed.pdf

HEARING
Case 2025-087 - 24 Sep 2026

Make results clickable.

---

# 6. CLIENT MANAGEMENT

Create a Clients page.

Top:

Clients

"Manage your clients and their legal matters."

Buttons:

* Add Client

Import Clients

Search

Filters

Table columns:

Client
Phone
CNIC
Active Cases
Last Activity
Outstanding
Status
Actions

Clicking a client opens a detailed profile.

---

# 7. CLIENT PROFILE

Create a complete client profile.

Header:

Client photo/avatar

Muhammad Ahmed

Individual Client

Phone
Email
CNIC

Buttons:

Edit
Add Case
Add Note
Upload Document

Tabs:

Overview
Cases
Documents
Payments
Notes
Activity

Overview should show:

Contact information

Address

Assigned lawyer

Total cases

Active cases

Outstanding fees

Last communication

---

# 8. CASE MANAGEMENT

Create Cases page.

Filters:

All
Active
Pending
Won
Closed
Adjourned

Additional filters:

Court
Judge
Case type
Lawyer
Date

Table:

Case Number
Case Title
Client
Court
Judge
Type
Next Hearing
Status

Example:

WP-2025-087

Muhammad Ahmed vs State

Peshawar High Court

Justice Example

Criminal

24 Sep 2026

Active

---

# 9. CASE DETAIL PAGE

This should be one of the most impressive screens.

Header:

Case #2025-087

Muhammad Ahmed vs State

Status: Active

Buttons:

Edit Case
Add Hearing
Upload Document
Add Task
Generate Summary

Information:

Client
Opposing Party
Court
Judge
Case Type
Filing Date
Case Number
Assigned Lawyer

Create tabs:

Overview
Timeline
Hearings
Documents
Tasks
Notes
Financials
AI Assistant
Activity

---

# 10. CASE TIMELINE

Create a beautiful chronological timeline.

Example:

12 Jan 2025
Case Filed

18 Jan 2025
First Hearing

05 Feb 2025
Reply Submitted

21 Mar 2025
Evidence Submitted

15 Apr 2025
Hearing Adjourned

24 Sep 2026
Next Hearing

Each timeline item should contain:

Date
Event
Description
Documents
Responsible person

---

# 11. HEARING MANAGEMENT

Create Hearings page.

Show:

Today's hearings
Tomorrow
This week
Upcoming

Calendar/list toggle.

Each hearing:

Case number
Case title
Court
Judge
Courtroom
Time
Lawyer
Status

Actions:

Mark attended
Adjourn
Reschedule
Add note
View case

---

# 12. CALENDAR

Create a full calendar.

Views:

Month
Week
Day
Agenda

Events:

Court hearings
Client meetings
Deadlines
Tasks
Appointments

Use different visual indicators for event types.

Click an event to open details.

Allow frontend interaction:

* Add event
* Edit event
* Reschedule
* Delete
* Mark complete

---

# 13. DOCUMENT MANAGEMENT

Create a professional document management system.

Page:

Documents

Categories:

Case Documents
Court Orders
Legal Notices
Applications
Evidence
Contracts
Client Documents
Templates

Show:

File name
Case
Client
Type
Date
Size
Uploaded by

Actions:

Preview
Download
Rename
Move
Delete

Add:

Upload Document

For prototype purposes, simulate uploads with predefined mock files.

---

# 14. DOCUMENT PREVIEW

Create a document preview screen.

Left side:

Document preview.

Right side:

Document information:

File name
Case
Client
Uploaded by
Date
Tags

Actions:

Download
Share
Rename
Move
Delete

Also include:

"Ask AI about this document"

button.

---

# 15. TASK MANAGEMENT

Create Tasks page.

Views:

List
Kanban

Task categories:

Court
Client
Document
Filing
Follow-up
Internal

Task fields:

Title
Case
Client
Assignee
Due date
Priority
Status

Kanban columns:

To Do
In Progress
Waiting
Completed

Allow drag-and-drop style interaction visually.

---

# 16. FINANCE

Create professional financial management.

Sections:

Revenue
Outstanding Fees
Expenses
Payments
Invoices

Dashboard cards:

Total Revenue
PKR 2,450,000

Outstanding
PKR 450,000

Expenses
PKR 320,000

Net
PKR 2,130,000

Create charts.

Payment table:

Client
Case
Amount
Date
Payment Method
Status

Buttons:

Record Payment
Create Invoice
Add Expense

---

# 17. CLIENT BILLING

Inside each client profile, show:

Total Legal Fees
Paid
Remaining

Payment history.

Create invoice preview.

Example:

LEGAL SERVICES INVOICE

Client:
Muhammad Ahmed

Case:
2025-087

Professional Fee:
PKR 100,000

Court Expenses:
PKR 15,000

Other Expenses:
PKR 5,000

Total:
PKR 120,000

Paid:
PKR 70,000

Remaining:
PKR 50,000

---

# 18. AI LEGAL ASSISTANT

Create an advanced AI assistant interface.

Do not connect to a real AI API.

Use simulated responses.

Layout:

Left:
Conversation history

Center:
Chat

Right:
Case context

Header:

AI Legal Assistant

Context:
Case #2025-087

Example user prompts:

"Summarize this case."

"Show the important dates."

"Find all documents related to the defendant."

"Create a case timeline."

"Summarize the latest court order."

"Draft a client update."

"Find missing documents."

"Compare these two documents."

Use realistic simulated AI responses.

Clearly label generated content as AI-generated.

---

# 19. AI CASE SUMMARY

Inside the case page create:

"Generate Case Summary"

After clicking, show a simulated generated summary:

Case Overview

Parties

Current Status

Key Facts

Important Dates

Recent Developments

Pending Actions

Documents

Next Hearing

Also include:

Copy
Export
Regenerate

---

# 20. AI DOCUMENT ANALYSIS

Create an interface where the advocate can select a document and ask:

"Summarize"

"Extract dates"

"Extract parties"

"Find important clauses"

"Identify missing information"

"Ask a question"

Show simulated results.

---

# 21. LEGAL DOCUMENT TEMPLATES

Create Templates page.

Categories:

Applications
Legal Notices
Agreements
Letters
Affidavits
Court Documents

Cards:

Bail Application
Legal Notice
Power of Attorney
Affidavit
Client Engagement Letter
Case Status Letter

Each template has:

Preview
Use Template
Edit

---

# 22. DOCUMENT GENERATOR

Create a form:

Select Template

Select Client

Select Case

Enter variables

Generate Document

Then show a generated document preview.

Example:

LEGAL NOTICE

To:
[Client/Party]

Case:
[Case Number]

Subject:
[Subject]

Body:
Generated document content...

Actions:

Edit
Save
Export PDF
Print

---

# 23. REPORTS

Create Reports dashboard.

Reports:

Case Status Report
Client Report
Hearing Report
Financial Report
Outstanding Fees
Case Type Analysis
Lawyer Performance
Monthly Activity

Include charts and tables.

Allow:

Date filter
Export
Print

---

# 24. TEAM MANAGEMENT

Create Team page.

Roles:

Admin
Advocate
Associate
Clerk
Accountant

Show:

Name
Role
Active Cases
Tasks
Status

Create permissions interface.

Example:

Admin
Can manage everything

Advocate
Cases, clients, documents, hearings

Clerk
Documents, hearings, tasks

Accountant
Payments, invoices, expenses

---

# 25. NOTIFICATIONS

Create notification center.

Examples:

"Case #2025-087 has a hearing tomorrow."

"Payment of PKR 50,000 received."

"Document uploaded."

"Filing deadline in 2 days."

"Task assigned to you."

Notifications should be interactive.

Clicking a notification should open the relevant page.

---

# 26. QUICK ADD

Create a global "+ Add" button.

Dropdown:

New Client
New Case
New Hearing
New Task
Upload Document
Record Payment
Create Invoice
Add Expense
Add Appointment

Each should open a polished modal/form.

Use frontend state so the new item appears in the relevant list after creation.

---

# 27. SETTINGS

Create Settings.

Sections:

Profile
Practice Information
Team
Notifications
Appearance
Security
Document Settings
Billing Settings
AI Settings

Allow frontend-only editing.

---

# 28. PROFILE

Create advocate profile:

Profile photo
Name
Professional title
Phone
Email
Office address
Bar registration information
Specializations

Office information:

Law firm name
Office phone
Office email
Office address

---

# 29. ACTIVITY LOG

Create a complete activity page.

Examples:

09:42 AM
Muhammad Ahmed's case updated.

09:30 AM
New document uploaded.

09:15 AM
Hearing date changed.

Yesterday
Payment recorded.

Show:

User
Action
Object
Date
Time

---

# 30. RESPONSIVE DESIGN

Desktop should be the primary presentation.

Also create responsive versions for:

Tablet
Mobile

On mobile:

Sidebar becomes a bottom/navigation drawer.

Tables become cards.

Actions remain accessible.

No horizontal overflow.

---

# 31. INTERACTION REQUIREMENTS

The prototype must not be static.

Create clickable navigation between all major pages.

Implement frontend-only state.

Examples:

Click "Add Client"
→ modal opens

Fill information
→ save

Client appears in client list

Click client
→ client profile opens

Click "Add Case"
→ case form opens

Save
→ case appears

Click case
→ case detail opens

Click "Add Hearing"
→ hearing modal opens

Save
→ hearing appears in calendar

Click document
→ document preview opens

Click AI Assistant
→ AI workspace opens

Click notification
→ related record opens

The advocate should be able to actually demonstrate these flows.

---

# 32. DEMO DATA

Populate the application with realistic mock data.

Create at least:

20 clients

30 cases

40 hearings

50 documents

20 tasks

15 payments

10 expenses

10 notifications

8 team members

Several legal document templates

Use realistic Pakistani names and legal scenarios.

Do not use lorem ipsum.

---

# 33. IMPORTANT EMPTY STATES

Create polished empty states.

Examples:

"No cases found"

"No upcoming hearings"

"No documents uploaded"

"No outstanding payments"

"No tasks assigned"

Each should have a useful action button.

---

# 34. ERROR AND CONFIRMATION STATES

Create:

Delete confirmation

Successful save

Successful upload

Payment recorded

Case created

Document deleted

Validation error

Required field error

Unsaved changes warning

---

# 35. SEARCH AND FILTER UX

Every major data page should support:

Search
Filter
Sort
Pagination

Examples:

Cases:
Search by case number, client, opposing party

Clients:
Search by name, phone, CNIC

Documents:
Search by filename, case, client

Hearings:
Filter by date, court, judge

---

# 36. ACCESSIBILITY

Maintain:

Strong text contrast

Readable font sizes

Clear focus states

Keyboard-friendly controls

Meaningful labels

Clear status indicators

Do not rely only on color to communicate information.

---

# 37. VISUAL DETAILS

Use:

Professional icons

Subtle hover states

Smooth transitions

Clear buttons

Consistent spacing

Consistent border radius

Consistent typography

Use data visualization only where it adds useful information.

Keep charts clean and readable.

---

# 38. DESIGN SYSTEM

Create reusable components:

Button
Input
Select
Date picker
Modal
Dropdown
Tooltip
Badge
Avatar
Card
Table
Tabs
Toast
Notification
Sidebar
Topbar
Calendar
Timeline
File card
Stat card
Chart
Empty state
Confirmation dialog

Keep all components visually consistent.

---

# 39. KEY DEMO FLOW

The most important presentation flow should be:

Dashboard

↓

Create Client

↓

Create Case

↓

Open Case

↓

View Case Timeline

↓

Add Hearing

↓

View Calendar

↓

Upload Document

↓

Open Document

↓

Ask AI

↓

Generate Case Summary

↓

Create Task

↓

Record Payment

↓

View Reports

This should feel like one connected application rather than separate screens.

---

# 40. PRESENTATION QUALITY

The prototype should look like a finished commercial software product.

Do not create a collection of disconnected mockups.

Every page should share:

Same navigation
Same typography
Same spacing
Same components
Same interaction patterns
Same data structure

The application should feel like one complete product.

Prioritize the screens an advocate will care about most:

1. Dashboard
2. Clients
3. Cases
4. Case Details
5. Hearings
6. Calendar
7. Documents
8. AI Assistant
9. Finance
10. Reports

These screens should receive the highest level of visual polish.

---

# 41. FINAL PROTOTYPE GOAL

When the advocate sees the prototype, he should immediately understand:

"I can manage my clients here."

"I can see all my cases here."

"I will never forget a hearing date."

"I can keep all my documents organized."

"I can track my fees."

"I can see what my staff is doing."

"I can search my entire practice."

"I can use AI to work with my case documents."

The final prototype should communicate the complete concept visually and interactively without requiring a backend.

Build the prototype as if it were a real product ready for a client demonstration.
