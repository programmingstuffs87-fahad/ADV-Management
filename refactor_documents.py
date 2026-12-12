import sys
import re

with open('electron/main/documents/document.repository.ts', 'r', encoding='utf-8') as f:
    content = f.read()

new_list = """  async list(filter: any = {}): Promise<{ data: any[], total: number, page: number, pageSize: number, totalPages: number }> {
    const conditions = [];

    if (filter.caseId) conditions.push(eq(documents.caseId, filter.caseId));
    if (filter.clientId) conditions.push(eq(documents.clientId, filter.clientId));
    if (filter.status) conditions.push(eq(documents.status, filter.status));
    if (filter.category) conditions.push(eq(documents.category, filter.category));
    
    if (filter.search) {
      const searchTerm = `%${filter.search}%`;
      conditions.push(
        or(
          like(documents.name, searchTerm),
          like(documents.originalFilename, searchTerm),
          like(documents.description, searchTerm)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const limit = filter.limit ? parseInt(filter.limit) : 50;
    const offset = filter.offset ? parseInt(filter.offset) : 0;

    const rows = db
      .select({
        document: documents,
        case: cases,
        client: clients,
        uploader: users
      })
      .from(documents)
      .leftJoin(cases, eq(documents.caseId, cases.id))
      .leftJoin(clients, eq(documents.clientId, clients.id))
      .leftJoin(users, eq(documents.uploadedById, users.id))
      .where(whereClause)
      .orderBy(desc(documents.createdAt))
      .limit(limit)
      .offset(offset)
      .all();

    const totalResult = db
      .select({ count: sql<number>`count(*)` })
      .from(documents)
      .where(whereClause)
      .get();

    const totalCount = totalResult?.count || 0;
    return {
      data: rows.map(r => this.mapToDto(r)),
      total: totalCount,
      page: Math.floor(offset / limit) + 1,
      pageSize: limit,
      totalPages: Math.ceil(totalCount / limit)
    };
  },"""

content = re.sub(r'async list\(filter: any = \{\}\).*?return \{\n      data: rows\.map\(r => this\.mapToDto\(r\)\),\n      total: totalResult\?.count \|\| 0\n    \};\n  \},', new_list, content, flags=re.DOTALL)

with open('electron/main/documents/document.repository.ts', 'w', encoding='utf-8') as f:
    f.write(content)
print("Updated documents repository list method")
