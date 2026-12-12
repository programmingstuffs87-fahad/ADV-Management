with open('e2e_team.py', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace('requests.patch(', 'requests.put(')

with open('e2e_team.py', 'w', encoding='utf-8') as f:
    f.write(content)
