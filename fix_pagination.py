import os
import re

for root, _, files in os.walk('electron/main'):
    for file in files:
        if file.endswith('.repository.ts'):
            path = os.path.join(root, file)
            with open(path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # replace .limit(limit) with .limit(Number(limit) || 50)
            new_content = re.sub(r'\.limit\(limit\)', r'.limit(Number(limit) || 50)', content)
            new_content = re.sub(r'\.offset\(offset\)', r'.offset(Number(offset) || 0)', new_content)
            
            if new_content != content:
                with open(path, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                print(f"Patched {path}")
