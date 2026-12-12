with open('electron/main/documents/document.service.ts', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("app.getPath('userData')", "getUserDataPath()")

s1 = "const absPath = path.join(userDataPath, 'documents', doc.relativePath);"
r1 = "if (!doc.relativePath) throw new Error('Missing path');\n      const absPath = path.join(userDataPath, 'documents', doc.relativePath);"
content = content.replace(s1, r1)

s2 = "const sourcePath = path.join(userDataPath, 'documents', doc.relativePath);"
r2 = "if (!doc.relativePath) throw new Error('Missing path');\n      const sourcePath = path.join(userDataPath, 'documents', doc.relativePath);"
content = content.replace(s2, r2)

s3 = "const sourcePath = path.join(userDataPath, 'documents', versionToRestore.relativePath);"
r3 = "if (!versionToRestore.relativePath) throw new Error('Missing path');\n      const sourcePath = path.join(userDataPath, 'documents', versionToRestore.relativePath);"
content = content.replace(s3, r3)

with open('electron/main/documents/document.service.ts', 'w', encoding='utf-8') as f:
    f.write(content)
