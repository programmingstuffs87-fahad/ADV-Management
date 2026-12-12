import urllib.request
import urllib.parse
import json
import time

BASE_URL = 'http://localhost:3001/api'
TOKEN = ''

def request(method, path, data=None):
    url = BASE_URL + path
    headers = {'Content-Type': 'application/json'}
    if TOKEN:
        headers['Authorization'] = f'Bearer {TOKEN}'
    
    reqData = json.dumps(data).encode('utf-8') if data else None
    req = urllib.request.Request(url, data=reqData, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as res:
            return json.loads(res.read().decode())
    except urllib.error.HTTPError as e:
        print(f"HTTPError: {e.code} - {e.read().decode()}")
        return None

def login():
    global TOKEN
    # Login via admin
    res = request('POST', '/auth/login', {'username': 'admin', 'password': 'password'})
    if res and res.get('success'):
        TOKEN = res['data']['token']
        print(f"Logged in, Token: {TOKEN[:10]}...")
    else:
        print("Failed to login with 'password'. Trying 'admin'...")
        res = request('POST', '/auth/login', {'username': 'admin', 'password': 'admin'})
        if res and res.get('success'):
            TOKEN = res['data']['token']
            print(f"Logged in, Token: {TOKEN[:10]}...")
        else:
            print("Failed to login")

def run_e2e():
    login()
    if not TOKEN: return
    
    print("1. Create Client")
    client = request('POST', '/clients', {
        'type': 'corporate',
        'name': 'E2E Corp ' + str(int(time.time())),
        'email': 'e2e@corp.com',
        'phone': '555-1234'
    })
    if not client or not client.get('success'): return print("Failed to create client")
    client_id = client['data']['id']
    print(f"Client ID: {client_id}")
    
    print("2. Create Case")
    case = request('POST', '/cases', {
        'clientId': client_id,
        'title': 'E2E Intellectual Property Dispute',
        'caseType': 'corporate',
        'court': 'High Court',
        'status': 'active'
    })
    if not case or not case.get('success'): return print("Failed to create case")
    case_id = case['data']['id']
    print(f"Case ID: {case_id}")
    
    print("3. Create Hearing")
    hearing = request('POST', '/hearings', {
        'caseId': case_id,
        'clientId': client_id,
        'title': 'Initial Proceeding',
        'hearingDate': '2030-01-01',
        'status': 'scheduled'
    })
    if not hearing or not hearing.get('success'): return print("Failed to create hearing")
    hearing_id = hearing['data']['id']
    print(f"Hearing ID: {hearing_id}")
    
    print("4. Create Task")
    task = request('POST', '/tasks', {
        'clientId': client_id,
        'caseId': case_id,
        'title': 'File E2E Affidavit',
        'dueDate': '2030-01-01',
        'status': 'todo',
        'priority': 'high'
    })
    if not task or not task.get('success'): return print("Failed to create task")
    task_id = task['data']['id']
    print(f"Task ID: {task_id}")
    
    print("5. Create Invoice")
    invoice = request('POST', '/finance/invoices', {
        'clientId': client_id,
        'caseId': case_id,
        'issueDate': '2030-01-01',
        'dueDate': '2030-02-01',
        'items': [{'description': 'Legal Consultation', 'quantity': 1, 'unitPrice': 1500000}]
    })
    if not invoice or not invoice.get('success'): return print("Failed to create invoice")
    invoice_id = invoice['data']['id']
    print(f"Invoice ID: {invoice_id}")
    
    print("6. Process Payment")
    payment = request('POST', '/finance/payments', {
        'invoiceId': invoice_id,
        'amount': 500000,
        'date': '2030-01-05',
        'method': 'bank_transfer'
    })
    if not payment or not payment.get('success'): return print("Failed to process payment")
    print(f"Payment processed")
    
    print("7. Complete Task")
    task_update = request('PATCH', f'/tasks/{task_id}', {'status': 'completed'})
    if not task_update or not task_update.get('success'): return print("Failed to complete task")
    print("Task completed")
    
    print("8. Archive Case")
    case_archive = request('POST', f'/cases/{case_id}/change-status', {'status': 'closed'})
    if not case_archive or not case_archive.get('success'): return print("Failed to close case")
    print("Case closed")
    
    print("E2E WORKFLOW SUCCESSFUL!")

if __name__ == '__main__':
    run_e2e()
