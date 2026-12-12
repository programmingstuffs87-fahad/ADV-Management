import os
import re

path = 'backend/src/routes/documents.routes.ts'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Add multer import
if 'import multer' not in content:
    content = re.sub(
        r'import \{ asyncHandler \} from \'./helper\.js\';',
        "import { asyncHandler } from './helper.js';\nimport multer from 'multer';\nimport os from 'node:os';\n\nconst uploadMw = multer({ dest: os.tmpdir() });",
        content
    )

# Fix /upload route
old_upload = """documentsRouter.post('/upload', asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const data = await documentService.upload(req.body, userId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));"""

new_upload = """documentsRouter.post('/upload', uploadMw.single('file'), asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const metadata = typeof req.body.metadata === 'string' ? JSON.parse(req.body.metadata) : req.body;
  if (req.file) {
    metadata.filePath = req.file.path;
    metadata.originalFilename = req.file.originalname;
  }
  const data = await documentService.upload(metadata, userId);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));"""

content = content.replace(old_upload, new_upload)

# Fix /versions route
old_versions = """documentsRouter.post('/:id/versions', asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const data = await documentService.uploadVersion(req.params.id, userId, req.body?.filePath);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));"""

new_versions = """documentsRouter.post('/:id/versions', uploadMw.single('file'), asyncHandler(async (req: any, res: any) => {
  const userId = authService.getSession()?.userId || '00000000-0000-0000-0000-000000000000';
  const filePath = req.file ? req.file.path : req.body?.filePath;
  const data = await documentService.uploadVersion(req.params.id, userId, filePath);
  res.json({ success: true, ...(data && typeof data === 'object' && !Array.isArray(data) && Array.isArray((data as any).data) ? data : { data }) });
}));"""

content = content.replace(old_versions, new_versions)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Patched documents.routes.ts")
