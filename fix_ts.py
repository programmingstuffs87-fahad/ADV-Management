import os

path = 'electron/main/hearings/hearing.service.ts'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("where(eq(cases.id, validatedData.caseId))", "where(eq(cases.id, data.caseId))")

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Patched TS error")
