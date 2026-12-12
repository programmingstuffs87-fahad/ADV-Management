import urllib.request
import urllib.parse
import json
import datetime

def post(url, data):
    req = urllib.request.Request(f"http://localhost:3001{url}", 
                                 data=json.dumps(data).encode('utf-8'), 
                                 headers={'Content-Type': 'application/json', 'x-user-id': 'devadmin'}, 
                                 method='POST')
    try:
        with urllib.request.urlopen(req) as response:
            res = json.loads(response.read().decode())
            data_val = res.get('data')
            return data_val.get('id') if isinstance(data_val, dict) else data_val
    except urllib.error.HTTPError as e:
        print(f"Error {e.code}: {e.read().decode()}")
        raise e

today = "2026-09-24"
next_week = "2026-09-29"
overdue = "2026-09-20"

# Create Client
client_id = post('/api/clients', {'name': 'LEXPRO DASHBOARD TEST CLIENT', 'type': 'corporate', 'phone': '03000000001'})
print(f"Created Client: {client_id}")

# Create Case
case_id = post('/api/cases', {'clientId': client_id, 'title': 'LEXPRO DASHBOARD TEST CASE', 'caseType': 'civil', 'priority': 'high', 'status': 'pending'})
print(f"Created Case: {case_id}")

# Hearing Today
hearing_today = post('/api/hearings', {'caseId': case_id, 'hearingDate': today, 'hearingTime': '14:00', 'purpose': 'Urgent Dashboard Injunction', 'court': 'Supreme Court'})
print(f"Hearing Today: {hearing_today}")

# Hearing Upcoming
hearing_up = post('/api/hearings', {'caseId': case_id, 'hearingDate': next_week, 'hearingTime': '09:00', 'purpose': 'Next Week Follow-up', 'court': 'High Court'})
print(f"Hearing Upcoming: {hearing_up}")

# Task Overdue
task_overdue = post('/api/tasks', {'caseId': case_id, 'title': 'Overdue Dashboard Task', 'dueDate': overdue, 'priority': 'high'})
print(f"Task Overdue: {task_overdue}")

# Invoice Overdue
invoice_overdue = post('/api/finance/invoices', {'clientId': client_id, 'caseId': case_id, 'invoiceDate': '2026-09-10', 'dueDate': overdue, 'totalAmount': 1000000, 'items': [{'description': 'Retainer', 'quantity': 1, 'rate': 1000000, 'amount': 1000000}]})
print(f"Invoice Overdue: {invoice_overdue}")

print("Dashboard Synthetic Data Created Successfully.")
