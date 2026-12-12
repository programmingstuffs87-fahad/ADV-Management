import os
import re

path = 'frontend/src/pages/CalendarPage.tsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace padding days with actual previous month days
prev_padding = """                {/* Empty padding days */}
                {Array.from({ length: firstDayOfWeek }).map((_, i) => {
                  const prevDaysInMonth = new Date(year, month, 0).getDate();
                  const d = prevDaysInMonth - firstDayOfWeek + i + 1;
                  return (
                    <div key={`prev-${i}`} style={{ background: 'var(--bg-card)', minHeight: 110, opacity: 0.5, padding: 8 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>{d}</div>
                    </div>
                  );
                })}"""
content = re.sub(
    r'\{\/\*\s*Empty padding days\s*\*\/\}.*?\}\)\)',
    prev_padding,
    content,
    flags=re.DOTALL
)

# Insert next month padding days after Calendar Days
next_padding = """
                {/* Next month overflow days */}
                {Array.from({ length: (7 - ((firstDayOfWeek + daysInMonth) % 7)) % 7 }).map((_, i) => (
                  <div key={`next-${i}`} style={{ background: 'var(--bg-card)', minHeight: 110, opacity: 0.5, padding: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>{i + 1}</div>
                  </div>
                ))}
"""
content = re.sub(
    r'(\s*)\}\)\}\n\s*<\/div>\n\s*\)\}',
    r'\1})}\n' + next_padding + r'\1</div>\n\1)}',
    content
)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Patched CalendarPage.tsx")
