import os
import re

directories = ['electron', 'backend', 'frontend', '.']
files_to_check = ['package.json', 'electron-builder.yml', 'electron-builder.json', 'vite.config.ts', 'index.html', 'src/main.ts', 'src/server.ts']

# Replace in package.json
for p in ['package.json', 'backend/package.json', 'frontend/package.json', 'electron/package.json']:
    if os.path.exists(p):
        with open(p, 'r', encoding='utf-8') as f:
            c = f.read()
        
        c = c.replace('"name": "figma-make-app"', '"name": "lexpro"')
        c = c.replace('"productName": "Advocate Management System"', '"productName": "LexPro"')
        c = c.replace('"shortcutName": "Advocate Management System"', '"shortcutName": "LexPro"')
        c = c.replace('"name": "advocate-management-system"', '"name": "lexpro"')
        c = c.replace('Figma Make App', 'LexPro')
        c = c.replace('Figma Make', 'LexPro')
        
        with open(p, 'w', encoding='utf-8') as f:
            f.write(c)

# Replace in electron-builder config
if os.path.exists('electron-builder.yml'):
    with open('electron-builder.yml', 'r', encoding='utf-8') as f:
        c = f.read()
    c = c.replace('Figma Make App', 'LexPro')
    c = c.replace('Figma Make', 'LexPro')
    with open('electron-builder.yml', 'w', encoding='utf-8') as f:
        f.write(c)

# Replace in index.html
if os.path.exists('index.html'):
    with open('index.html', 'r', encoding='utf-8') as f:
        c = f.read()
    c = c.replace('<!-- figma:title -->', 'LexPro')
    c = c.replace('<title>Figma Make App</title>', '<title>LexPro</title>')
    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(c)

# Replace in electron main.ts window title
if os.path.exists('electron/main/index.ts'):
    with open('electron/main/index.ts', 'r', encoding='utf-8') as f:
        c = f.read()
    c = re.sub(r"title:\s*['\"].*?['\"]", "title: 'LexPro'", c)
    with open('electron/main/index.ts', 'w', encoding='utf-8') as f:
        f.write(c)

print("Product identity patched to LexPro.")
