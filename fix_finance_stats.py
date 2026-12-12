import sys

with open('electron/main/dashboard/dashboard.service.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# Add collectedFees and totalExpenses calculation
target = "const outstandingFees = (await db.select({ total: sql<number>`sum(balance_due)` }).from(invoices).where(sql`${invoices.status} NOT IN ('paid', 'void', 'cancelled')`))[0]?.total || 0;"
replacement = """const outstandingFees = (await db.select({ total: sql<number>`sum(balance_due)` }).from(invoices).where(sql`${invoices.status} NOT IN ('paid', 'void', 'cancelled')`))[0]?.total || 0;
    const collectedFees = (await db.select({ total: sql<number>`sum(amount)` }).from(payments))[0]?.total || 0;
    const totalExpenses = (await db.select({ total: sql<number>`sum(amount)` }).from(expenses))[0]?.total || 0;"""

if target in content:
    content = content.replace(target, replacement)
    content = content.replace('outstandingFees,', 'outstandingFees,\n      collectedFees,\n      totalExpenses,')
    with open('electron/main/dashboard/dashboard.service.ts', 'w', encoding='utf-8') as f:
        f.write(content)
    print("Fixed service!")
else:
    print("Could not find the target string!")
