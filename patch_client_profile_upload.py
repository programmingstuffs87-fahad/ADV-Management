import os
import re

path = 'frontend/src/pages/ClientProfile.tsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

old_submit = """    const handleUploadSubmit = async () => {
      try {
        let payload = { ...uploadMetadata, clientId };
        if (selectedFile) {
          payload = { ...payload, filePath: (selectedFile as any).path, name: uploadMetadata.name || selectedFile.name };
        }
        const res = await (window as any).api.documents.upload(payload);"""

new_submit = """    const handleUploadSubmit = async () => {
      try {
        let payload = { ...uploadMetadata, clientId };
        if (selectedFile) {
          payload.name = uploadMetadata.name || selectedFile.name;
        }
        
        let finalPayload: any = payload;
        if (selectedFile) {
          const formData = new FormData();
          formData.append('file', selectedFile);
          formData.append('metadata', JSON.stringify(payload));
          finalPayload = formData;
        }
        
        const res = await (window as any).api.documents.upload(finalPayload);"""

content = content.replace(old_submit, new_submit)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Patched ClientProfile.tsx")
