import os
import re

path = 'backend/src/routes/ai.routes.ts'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace('ai_deepseek_api_key', 'ai_openai_api_key')
content = content.replace('DeepSeek', 'OpenAI')

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Patched ai.routes.ts")
