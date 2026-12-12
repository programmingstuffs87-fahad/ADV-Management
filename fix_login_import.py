import os

path = 'frontend/src/pages/Login.tsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("import React, { useState } from 'react';", "import { useState } from 'react';")
content = content.replace("placeholder=\"\"", "placeholder=\"••••••••\"")
content = content.replace("placeholder=\"????????\"", "placeholder=\"••••••••\"")

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Fixed imports in Login.tsx")
