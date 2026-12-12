import sys

with open('electron/main/cases/case.repository.ts', 'r', encoding='utf-8') as f:
    content = f.read()

new_method = """  async conflictCheck(data: { name?: string; phone?: string; email?: string; organization?: string; cnic?: string }) {
    const results: any[] = [];
    const check = (field: string, value: string | undefined, dbField: any) => {
      if (!value) return;
      const matches = db.select({ id: clients.id, name: clients.name, type: sql<string>`'client'` }).from(clients).where(eq(dbField, value)).all();
      results.push(...matches.map(m => ({ ...m, matchField: field })));
    };
    check('name', data.name, clients.name);
    check('phone', data.phone, clients.phone);
    check('email', data.email, clients.email);
    check('cnic', data.cnic, clients.cnic);
    
    if (data.name) {
      const partyMatches = db.select({ id: caseParties.caseId, name: caseParties.name, type: sql<string>`'party'` }).from(caseParties).where(like(caseParties.name, `%${data.name}%`)).all();
      results.push(...partyMatches.map(m => ({ ...m, matchField: 'name' })));
    }
    return results;
  },\n"""

if 'conflictCheck' not in content:
    content = content.replace('async checkDuplicates', new_method + '  async checkDuplicates')
    with open('electron/main/cases/case.repository.ts', 'w', encoding='utf-8') as f:
        f.write(content)

with open('electron/main/cases/case.service.ts', 'r', encoding='utf-8') as f:
    content = f.read()

new_svc = """  async conflictCheck(data: any) {
    authService.requireAuth('cases.view');
    return caseRepository.conflictCheck(data);
  },\n"""

if 'conflictCheck' not in content:
    content = content.replace('async checkDuplicates', new_svc + '  async checkDuplicates')
    with open('electron/main/cases/case.service.ts', 'w', encoding='utf-8') as f:
        f.write(content)
print("done svc and repo")
