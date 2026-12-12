import sys

with open('frontend/src/pages/CaseDetail.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("export default function CaseDetail({ caseId, onNavigate }: Props) {", "import HearingActionModal from '../components/HearingActionModal';\nimport CreateHearingModal from '../components/CreateHearingModal';\n\nexport default function CaseDetail({ caseId, onNavigate }: Props) {\n  const [hearingAction, setHearingAction] = useState<any>(null);")

actions_col = '<th key="actions" style={{ padding: \'12px 20px\', textAlign: \'left\', fontSize: 12, fontWeight: 600, color: \'var(--text-faint)\', textTransform: \'uppercase\' }}>Actions</th>'
content = content.replace('</tr></thead>', actions_col + '</tr></thead>')

action_buttons = """                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {h.status === 'scheduled' && (
                        <>
                          <button onClick={() => setHearingAction({ action: 'complete', hearing: h })} style={{ padding: '4px 8px', fontSize: 11, background: 'var(--green-subtle)', color: 'var(--green)', border: 'none', borderRadius: 4, cursor: 'pointer' }}>Complete</button>
                          <button onClick={() => setHearingAction({ action: 'adjourn', hearing: h })} style={{ padding: '4px 8px', fontSize: 11, background: 'var(--amber-subtle)', color: 'var(--amber)', border: 'none', borderRadius: 4, cursor: 'pointer' }}>Adjourn</button>
                          <button onClick={() => setHearingAction({ action: 'reschedule', hearing: h })} style={{ padding: '4px 8px', fontSize: 11, background: 'var(--bg-elevated)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }}>Reschedule</button>
                        </>
                      )}
                      {h.status === 'adjourned' && (
                        <button onClick={() => setHearingAction({ action: 'reschedule', hearing: h })} style={{ padding: '4px 8px', fontSize: 11, background: 'var(--bg-elevated)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }}>Schedule Next</button>
                      )}
                    </div>
                  </td>"""

content = content.replace("<td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{h.orderSummary || h.outcome || h.adjournmentReason || h.notes || '-'}</td>", "<td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--text-muted)' }}>{h.orderSummary || h.outcome || h.adjournmentReason || h.notes || '-'}</td>\n" + action_buttons)

content = content.replace("</div>\n    </div>\n  );\n}", "</div>\n\n      {hearingAction && <HearingActionModal action={hearingAction.action} hearing={hearingAction.hearing} onClose={() => setHearingAction(null)} onSave={() => { setHearingAction(null); fetchData(); }} />}\n    </div>\n  );\n}")

with open('frontend/src/pages/CaseDetail.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print("Updated CaseDetail with action modal")
