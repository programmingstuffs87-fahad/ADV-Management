import sys

with open('frontend/src/pages/ClientProfile.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# First we need a useRef hook
if 'useRef' not in content:
    content = content.replace('useState, useEffect, useCallback', 'useState, useEffect, useCallback, useRef')

# Then we need to add the photoInput ref inside the component
if 'const photoInputRef =' not in content:
    content = content.replace('const [loading, setLoading] = useState(true);', 'const [loading, setLoading] = useState(true);\n  const photoInputRef = useRef<HTMLInputElement>(null);\n  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {\n    if (e.target.files && e.target.files[0]) {\n      await (window as any).api.clients.uploadPhoto(clientId, e.target.files[0]);\n      loadData();\n    }\n  };')

# Find the onClick
old_str = "onClick={() => (window as any).api.clients?.uploadPhoto?.(clientId).then(loadData)}"
new_str = 'onClick={() => photoInputRef.current?.click()}'
content = content.replace(old_str, new_str)

# Inject the input above the div
old_div = "<div style={{ position: 'relative', flexShrink: 0 }}>"
new_div = "<div style={{ position: 'relative', flexShrink: 0 }}>\n            <input type=\"file\" ref={photoInputRef} style={{ display: 'none' }} accept=\"image/*\" onChange={handlePhotoUpload} />"

if '<input type="file" ref={photoInputRef}' not in content:
    content = content.replace(old_div, new_div, 1)

with open('frontend/src/pages/ClientProfile.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print("ClientProfile photo upload replaced.")
