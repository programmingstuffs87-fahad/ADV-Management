import os
import re

# 1. Rename Team.tsx to Staff.tsx
if os.path.exists('frontend/src/pages/Team.tsx'):
    with open('frontend/src/pages/Team.tsx', 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Replace texts
    content = content.replace('export default function Team', 'export default function Staff')
    content = content.replace('TeamMember', 'StaffMember')
    content = content.replace('Team Management', 'Staff Management')
    content = content.replace('Team directory and access control', 'Staff directory and access control')
    
    with open('frontend/src/pages/Staff.tsx', 'w', encoding='utf-8') as f:
        f.write(content)
    os.remove('frontend/src/pages/Team.tsx')

# 2. Update Layout.tsx
with open('frontend/src/components/Layout.tsx', 'r', encoding='utf-8') as f:
    content = f.read()
content = content.replace("{ id: 'team', label: 'Team', icon: Users2 },", "{ id: 'staff', label: 'Staff', icon: Users2 },")
content = content.replace("team: 'Team',", "staff: 'Staff',")
with open('frontend/src/components/Layout.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

# 3. Update App.tsx
with open('frontend/src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()
content = content.replace("import Team from './pages/Team';", "import Staff from './pages/Staff';")
content = content.replace("case 'team': page = <Team {...pageProps} />; break;", "case 'staff': page = <Staff {...pageProps} />; break;")
with open('frontend/src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

# 4. Update types.ts
with open('frontend/src/types.ts', 'r', encoding='utf-8') as f:
    content = f.read()
content = content.replace("'team' |", "'staff' |")
content = content.replace("interface TeamMember", "export interface StaffMember")
content = content.replace("export interface TeamMember", "export interface StaffMember")
with open('frontend/src/types.ts', 'w', encoding='utf-8') as f:
    f.write(content)

print("Replaced Team with Staff in frontend components.")
