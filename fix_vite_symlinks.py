import os

path = 'vite.config.ts'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("resolve: {\n    alias:", "resolve: {\n    preserveSymlinks: true,\n    alias:")

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Updated vite.config.ts")
