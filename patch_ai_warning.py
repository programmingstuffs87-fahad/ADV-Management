import os
import re

path = 'frontend/src/pages/AIAssistant.tsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

old_warn = "LexPro AI provides operational and informational assistance based on available data. Review AI-generated content before relying on it for legal or professional decisions."
new_warn = "AI-generated information should be reviewed by a qualified legal professional before use."

if old_warn in content:
    content = content.replace(old_warn, new_warn)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Replaced AI warning.")
else:
    print("AI warning not found.")
