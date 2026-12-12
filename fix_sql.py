import sys

with open('electron/main/dashboard/dashboard.service.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# I will find the exact broken string and replace it.
old_broken = "sql${hearings.hearingDate} > , sql${hearings.hearingDate} <= , sql${hearings.status} != 'cancelled')).orderBy(hearings.hearingDate);"
new_correct = "sql`${hearings.hearingDate} > ${today}`, sql`${hearings.hearingDate} <= ${nextWeek}`, sql`${hearings.status} != 'cancelled'`)).orderBy(hearings.hearingDate);"

if old_broken in content:
    content = content.replace(old_broken, new_correct)
    with open('electron/main/dashboard/dashboard.service.ts', 'w', encoding='utf-8') as f:
        f.write(content)
    print("Fixed!")
else:
    print("Could not find the broken string!")
