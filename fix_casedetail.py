import sys

with open('frontend/src/pages/CaseDetail.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

if 'import HearingActionModal' not in content:
    content = content.replace("import SendWhatsAppModal from '../components/SendWhatsAppModal';", "import SendWhatsAppModal from '../components/SendWhatsAppModal';\nimport HearingActionModal from '../components/HearingActionModal';")

if 'const [hearingAction, setHearingAction] = useState<any>(null);' not in content:
    content = content.replace("const [tab, setTab] = useState<Tab>('overview');", "const [tab, setTab] = useState<Tab>('overview');\n  const [hearingAction, setHearingAction] = useState<any>(null);")

# Remove duplicate footer
parts = content.split("</div>\n    </div>\n  );\n}\n      {hearingAction")
if len(parts) > 1:
    content = parts[0] + "</div>\n\n      {hearingAction && <HearingActionModal action={hearingAction.action} hearing={hearingAction.hearing} onClose={() => setHearingAction(null)} onSave={() => { setHearingAction(null); fetchData(); }} />}\n    </div>\n  );\n}"

with open('frontend/src/pages/CaseDetail.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print("CaseDetail fixed")
