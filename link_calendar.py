import sys

with open('frontend/src/pages/CalendarPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("export default function CalendarPage({ state, onNavigate }: Props) {", "import CreateHearingModal from '../components/CreateHearingModal';\n\nexport default function CalendarPage({ state, onNavigate }: Props) {\n  const [showModal, setShowModal] = useState(false);")
content = content.replace("onClick={() => onNavigate('hearings')}", "onClick={() => setShowModal(true)}")
content = content.replace("</div>\n    </div>\n  );\n}", "</div>\n\n      {showModal && <CreateHearingModal onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); fetchMonthData(); }} />}\n    </div>\n  );\n}")

with open('frontend/src/pages/CalendarPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
