import os
import re

path = 'backend/src/server.ts'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("startWorker();", "// startWorker();")

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Disabled startWorker")
