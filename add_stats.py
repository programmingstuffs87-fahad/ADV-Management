import sys

with open('electron/main/hearings/hearing.repository.ts', 'r', encoding='utf-8') as f:
    content = f.read()

new_stats = """  async getStats(): Promise<any> {
    const pad = (n: number) => n.toString().padStart(2, '0');
    const d = new Date();
    const todayStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    const total = db.select({ count: sql<number>`count(*)` }).from(hearings).get()?.count || 0;
    const today = db.select({ count: sql<number>`count(*)` }).from(hearings).where(eq(hearings.hearingDate, todayStr)).get()?.count || 0;
    const upcoming = db.select({ count: sql<number>`count(*)` }).from(hearings).where(and(gte(hearings.hearingDate, todayStr), eq(hearings.status, 'scheduled'))).get()?.count || 0;
    const adjourned = db.select({ count: sql<number>`count(*)` }).from(hearings).where(eq(hearings.status, 'adjourned')).get()?.count || 0;
    const completed = db.select({ count: sql<number>`count(*)` }).from(hearings).where(eq(hearings.status, 'completed')).get()?.count || 0;

    return { all: total, today, upcoming, adjourned, completed };
  },\n"""

if 'async getStats' not in content:
    content = content.replace('async list', new_stats + '  async list')
    with open('electron/main/hearings/hearing.repository.ts', 'w', encoding='utf-8') as f:
        f.write(content)

with open('electron/main/hearings/hearing.service.ts', 'r', encoding='utf-8') as f:
    content = f.read()

new_svc = """  async getStats(): Promise<any> {
    await authService.requireAuth();
    return hearingRepository.getStats();
  },\n"""

if 'async getStats' not in content:
    content = content.replace('async list', new_svc + '  async list')
    with open('electron/main/hearings/hearing.service.ts', 'w', encoding='utf-8') as f:
        f.write(content)
print("Added getStats")
