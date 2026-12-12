import sys

with open('electron/main/cases/case.repository.ts', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("sql<number>\count(*)\ ", "sql<number>`count(*)`")

with open('electron/main/cases/case.repository.ts', 'w', encoding='utf-8') as f:
    f.write(content)
print("fixed backticks")
