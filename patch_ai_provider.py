import os
import re

# 1. Update deepseek.provider.ts to openai.provider.ts
with open('electron/main/ai/deepseek.provider.ts', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace('DeepSeekProvider', 'OpenAIProvider')
content = content.replace('deepseek-chat', 'gpt-3.5-turbo')
content = content.replace('https://api.deepseek.com/v1', 'https://api.openai.com/v1')
content = content.replace('ai_deepseek_api_key', 'ai_openai_api_key')
content = content.replace('DeepSeek', 'OpenAI')

with open('electron/main/ai/openai.provider.ts', 'w', encoding='utf-8') as f:
    f.write(content)
os.remove('electron/main/ai/deepseek.provider.ts')

# 2. Update ai.service.ts
with open('electron/main/ai/ai.service.ts', 'r', encoding='utf-8') as f:
    content = f.read()
content = content.replace('deepseek.provider', 'openai.provider')
content = content.replace('DeepSeekProvider', 'OpenAIProvider')
with open('electron/main/ai/ai.service.ts', 'w', encoding='utf-8') as f:
    f.write(content)

# 3. Update Settings.tsx
path = 'frontend/src/pages/Settings.tsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace('ai_deepseek_api_key', 'ai_openai_api_key')
content = content.replace('DeepSeek', 'OpenAI')

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)

# 4. Update AIAssistant.tsx
path = 'frontend/src/pages/AIAssistant.tsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace('DeepSeek', 'OpenAI')
content = content.replace('deepseek-chat', 'gpt-3.5-turbo')

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Swapped DeepSeek to OpenAI provider.")
