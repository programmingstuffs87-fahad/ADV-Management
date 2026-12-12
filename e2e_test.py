import urllib.request
import urllib.parse
import json

def post(url, data):
    req = urllib.request.Request(f"http://localhost:3001{url}", 
                                 data=json.dumps(data).encode('utf-8'), 
                                 headers={'Content-Type': 'application/json', 'x-user-id': 'devadmin'}, 
                                 method='POST')
    with urllib.request.urlopen(req) as response:
        return json.loads(response.read().decode())

# 1. Create Client
client_res = post('/api/clients', {'name': 'LexPro Runtime Test Client', 'type': 'individual', 'phone': '03001234567'})
client_id = client_res.get('data')
print(f"Created Client: {client_id}")

# 2. Create Case
case_res = post('/api/cases', {'clientId': client_id, 'title': 'Test Workflow Case', 'caseType': 'civil', 'priority': 'high', 'status': 'active'})
case_id = case_res.get('data')
print(f"Created Case: {case_id}")

# 3. Create Hearing
hearing_res = post('/api/hearings', {'caseId': case_id, 'hearingDate': '2026-10-25', 'purpose': 'Initial Argument'})
hearing_id = hearing_res.get('data')
print(f"Created Hearing: {hearing_id}")

# 4. Create Task
task_res = post('/api/tasks', {'caseId': case_id, 'title': 'Submit Documents', 'dueDate': '2026-10-20', 'priority': 'high'})
task_id = task_res.get('data')
print(f"Created Task: {task_id}")

# 5. Create Invoice
invoice_res = post('/api/finance/invoices', {'clientId': client_id, 'caseId': case_id, 'invoiceDate': '2026-09-24', 'dueDate': '2026-10-01', 'totalAmount': 5000000, 'items': [{'description': 'Legal Fees', 'quantity': 1, 'rate': 5000000, 'amount': 5000000}]})
invoice_id = invoice_res.get('data')
print(f"Created Invoice: {invoice_id}")
