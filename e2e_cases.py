import requests
import time
import json
import uuid

API_BASE = "http://localhost:3001/api"

print("1. Create Client")
client_data = {
    "name": "E2E Workflow Client",
    "type": "individual",
    "phone": "03009998887",
    "email": "e2e@example.com"
}
res = requests.post(f"{API_BASE}/clients", json=client_data).json()
client_id = res['data']['id']
print("Client ID:", client_id)

print("2. Create Case")
case_data = {
    "clientId": client_id,
    "title": "E2E State vs E2E Client",
    "caseType": "criminal",
    "priority": "high"
}
res = requests.post(f"{API_BASE}/cases", json=case_data).json()
case_id = res['data']['id']
print("Case ID:", case_id)

print("3. Assign Court / Judge")
# we don't have courts/judges endpoint in python script right now, let's create them if they exist or just assign by string via update
requests.put(f"{API_BASE}/cases/{case_id}", json={"court": "High Court E2E", "judge": "Honorable Judge X"})

print("4. Add Party")
party_data = {
    "name": "Prosecutor John Doe",
    "role": "opposing_counsel",
    "phone": "03001112223"
}
requests.post(f"{API_BASE}/cases/{case_id}/parties", json=party_data)

print("5. Add Case Note")
requests.post(f"{API_BASE}/cases/{case_id}/notes", json={"content": "Initial case assessment completed."})

print("6. Schedule Hearing")
hearing_data = {
    "caseId": case_id,
    "hearingDate": "2026-10-15",
    "purpose": "First Appearance",
    "court": "High Court E2E",
    "judge": "Honorable Judge X"
}
requests.post(f"{API_BASE}/hearings", json=hearing_data)

print("7. Create Task")
task_data = {
    "caseId": case_id,
    "clientId": client_id,
    "title": "Prepare Defense Brief",
    "dueDate": "2026-10-10",
    "priority": "high",
    "status": "pending"
}
requests.post(f"{API_BASE}/tasks", json=task_data)

print("8. Create Invoice")
invoice_data = {
    "caseId": case_id,
    "clientId": client_id,
    "issueDate": "2026-09-24",
    "dueDate": "2026-10-24",
    "subtotal": 5000000, # 50,000.00 PKR
    "taxAmount": 0,
    "total": 5000000,
    "status": "pending",
    "items": [{"description": "Retainer Fee", "quantity": 1, "rate": 5000000, "amount": 5000000}]
}
res = requests.post(f"{API_BASE}/finance/invoices", json=invoice_data).json()
inv_id = res['data']['id']

print("9. Record Payment")
payment_data = {
    "invoiceId": inv_id,
    "caseId": case_id,
    "clientId": client_id,
    "amount": 2500000, # 25,000.00 PKR
    "paymentDate": "2026-09-24",
    "paymentMethod": "bank_transfer",
    "reference": "TRX-123"
}
requests.post(f"{API_BASE}/finance/payments", json=payment_data)

print("10. Change Case Status")
requests.post(f"{API_BASE}/cases/{case_id}/status", json={"status": "active", "reason": "Proceeding to trial"})

print("DONE. Workflow successfully executed.")
