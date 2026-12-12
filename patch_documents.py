import os
import re

path = 'frontend/src/pages/Documents.tsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Add hidden file inputs to the component
file_inputs = """
  const fileInputRef = useRef<HTMLInputElement>(null);
  const versionInputRef = useRef<HTMLInputElement>(null);
  const [uploadMetadata, setUploadMetadata] = useState<any>({});
  const [versionDocId, setVersionDocId] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('metadata', JSON.stringify(uploadMetadata));
    
    try {
      const res = await (window as any).api.documents.upload(formData);
      if (res && res.success) fetchDocs();
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    }
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleVersionChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !versionDocId) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await (window as any).api.documents.uploadVersion(versionDocId, formData);
      if (res && res.success) {
        fetchDocs();
        handleSelectDoc(res.data);
      }
    } catch (err) {
      console.error(err);
      alert('Version upload failed');
    }
    
    if (versionInputRef.current) versionInputRef.current.value = '';
    setVersionDocId(null);
  };
"""

content = re.sub(
    r'const CATEGORIES = \[',
    file_inputs + '\n  const CATEGORIES = [',
    content
)

# Update the main upload button
old_upload_btn = """<button onClick={() => {
              (window as any).api.documents.upload({}).then((res: any) => {
                if (res && res.success) fetchDocs();
              });
            }} style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '6px', fontSize: 14, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>"""

new_upload_btn = """<input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} />
            <input type="file" ref={versionInputRef} style={{ display: 'none' }} onChange={handleVersionChange} />
            <button onClick={() => {
              setUploadMetadata({});
              fileInputRef.current?.click();
            }} style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '6px', fontSize: 14, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>"""

content = content.replace(old_upload_btn, new_upload_btn)

# Update the version upload action
old_version_action = """      } else if (action === 'upload_version') {
        const res = await (window as any).api.documents.uploadVersion(docId);
        if (res?.success) {
          fetchDocs();
          handleSelectDoc(res.data);
        }
      }"""

new_version_action = """      } else if (action === 'upload_version') {
        setVersionDocId(docId);
        versionInputRef.current?.click();
      }"""

content = content.replace(old_version_action, new_version_action)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Patched Documents.tsx")
