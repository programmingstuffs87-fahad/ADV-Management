import sys

with open('electron/main/timeline/timeline.repository.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace all missing .all()
replacements = [
    ("where(eq(hearings.caseId, caseId));", "where(eq(hearings.caseId, caseId)).all();"),
    ("where(eq(tasks.caseId, caseId));", "where(eq(tasks.caseId, caseId)).all();"),
    ("where(eq(documents.caseId, caseId));", "where(eq(documents.caseId, caseId)).all();"),
    ("where(eq(invoices.caseId, caseId));", "where(eq(invoices.caseId, caseId)).all();"),
    ("where(eq(payments.caseId, caseId));", "where(eq(payments.caseId, caseId)).all();"),
    ("where(eq(auditLogs.entityId, caseId));", "where(eq(auditLogs.entityId, caseId)).all();"),
    ("where(eq(caseStatusHistory.caseId, caseId));", "where(eq(caseStatusHistory.caseId, caseId)).all();"),
    ("where(eq(caseNotes.caseId, caseId));", "where(eq(caseNotes.caseId, caseId)).all();"),
    ("where(eq(communications.caseId, caseId));", "where(eq(communications.caseId, caseId)).all();"),
    ("where(eq(cases.clientId, clientId));", "where(eq(cases.clientId, clientId)).all();"),
    ("where(eq(tasks.clientId, clientId));", "where(eq(tasks.clientId, clientId)).all();"),
    ("where(eq(documents.clientId, clientId));", "where(eq(documents.clientId, clientId)).all();"),
    ("where(eq(invoices.clientId, clientId));", "where(eq(invoices.clientId, clientId)).all();"),
    ("where(eq(payments.clientId, clientId));", "where(eq(payments.clientId, clientId)).all();"),
    ("where(eq(auditLogs.entityId, clientId));", "where(eq(auditLogs.entityId, clientId)).all();"),
]

for old, new in replacements:
    content = content.replace(old, new)

with open('electron/main/timeline/timeline.repository.ts', 'w', encoding='utf-8') as f:
    f.write(content)

print("Added .all() safely")
