import sys
import re

with open('electron/main/tasks/task.repository.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# Make sure we import required functions
if "import { eq, desc, asc, like, or, and, sql, gte, lte, lt } from 'drizzle-orm';" not in content:
    content = content.replace("import { eq, desc, asc, like, or, and, sql, gte, lte } from 'drizzle-orm';", "import { eq, desc, asc, like, or, and, sql, gte, lte, lt, ne } from 'drizzle-orm';")
if "import { eq, desc, asc, like, or, and, sql, gte, lte, lt, ne } from 'drizzle-orm';" not in content:
    content = content.replace("import { eq, desc, asc, like, or, and, sql, gte, lte, lt } from 'drizzle-orm';", "import { eq, desc, asc, like, or, and, sql, gte, lte, lt, ne } from 'drizzle-orm';")

new_list = """  async list(filter: any = {}): Promise<{ data: any[], total: number, page: number, pageSize: number, totalPages: number }> {
    const conditions = [];

    const d = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const todayStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    if (filter.status) {
      if (filter.status === 'pending') {
        conditions.push(or(eq(tasks.status, 'pending'), eq(tasks.status, 'todo'), eq(tasks.status, 'waiting')));
      } else if (filter.status === 'in_progress') {
        conditions.push(or(eq(tasks.status, 'in_progress'), eq(tasks.status, 'in-progress')));
      } else {
        conditions.push(eq(tasks.status, filter.status));
      }
    }
    
    if (filter.priority) {
      conditions.push(eq(tasks.priority, filter.priority));
    }
    if (filter.caseId) {
      conditions.push(eq(tasks.caseId, filter.caseId));
    }
    if (filter.clientId) {
      conditions.push(eq(tasks.clientId, filter.clientId));
    }
    if (filter.type) {
      conditions.push(eq(tasks.taskType, filter.type));
    }
    if (filter.assigneeId) {
      conditions.push(eq(tasks.assignedUserId, filter.assigneeId));
    }

    if (filter.dateFilter === 'overdue') {
      conditions.push(lt(tasks.dueDate, todayStr));
      conditions.push(ne(tasks.status, 'completed'));
      conditions.push(ne(tasks.status, 'cancelled'));
    } else if (filter.dateFilter === 'dueToday') {
      conditions.push(eq(tasks.dueDate, todayStr));
      conditions.push(ne(tasks.status, 'completed'));
      conditions.push(ne(tasks.status, 'cancelled'));
    } else if (filter.dateFilter === 'upcoming') {
      conditions.push(gte(tasks.dueDate, todayStr));
      conditions.push(ne(tasks.status, 'completed'));
      conditions.push(ne(tasks.status, 'cancelled'));
    }

    if (filter.dateFrom) {
      conditions.push(gte(tasks.dueDate, filter.dateFrom));
    }
    if (filter.dateTo) {
      conditions.push(lte(tasks.dueDate, filter.dateTo));
    }

    if (filter.search) {
      const searchTerm = `%${filter.search}%`;
      conditions.push(
        or(
          like(tasks.title, searchTerm),
          like(tasks.description, searchTerm),
          like(cases.caseNumber, searchTerm),
          like(cases.title, searchTerm),
          like(clients.name, searchTerm)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const limit = filter.limit ? parseInt(filter.limit) : 50;
    const offset = filter.offset ? parseInt(filter.offset) : 0;

    const rows = db
      .select({
        task: tasks,
        case: cases,
        client: clients,
        assignee: users
      })
      .from(tasks)
      .leftJoin(cases, eq(tasks.caseId, cases.id))
      .leftJoin(clients, eq(tasks.clientId, clients.id))
      .leftJoin(users, eq(tasks.assignedUserId, users.id))
      .where(whereClause)
      .orderBy(asc(tasks.dueDate), desc(tasks.priority))
      .limit(limit)
      .offset(offset)
      .all();

    const totalResult = db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .leftJoin(cases, eq(tasks.caseId, cases.id))
      .leftJoin(clients, eq(tasks.clientId, clients.id))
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

# Replace the list method
import re
content = re.sub(r'async list\(filter: any = \{\}\).*?return \{.*?data: rows.*?total: totalResult\?.count \|\| 0\n    \};\n  \},', new_list, content, flags=re.DOTALL)

with open('electron/main/tasks/task.repository.ts', 'w', encoding='utf-8') as f:
    f.write(content)

print("Tasks list updated")
