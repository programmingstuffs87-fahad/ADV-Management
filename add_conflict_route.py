import sys

with open('backend/src/routes/cases.routes.ts', 'r', encoding='utf-8') as f:
    content = f.read()

new_route = """casesRouter.post('/conflict-check', asyncHandler(async (req, res) => {
  const data = await caseService.conflictCheck(req.body);
  res.json({ success: true, data });
}));\n"""

if '/conflict-check' not in content:
    content = content.replace("casesRouter.get('/stats',", new_route + "casesRouter.get('/stats',")
    with open('backend/src/routes/cases.routes.ts', 'w', encoding='utf-8') as f:
        f.write(content)
print("done")
