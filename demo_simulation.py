import urllib.request
import urllib.parse
import json
import time
import random
import sys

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
        print(f"HTTPError: {e.code} - {e.read().decode()} on {method} {path}")
        return None
    except Exception as e:
        print(f"Error: {str(e)} on {method} {path}")
        return None

def login():
    global TOKEN
    res = request('POST', '/auth/login', {'username': 'admin', 'password': 'password'})
    if not (res and res.get('success')):
        res = request('POST', '/auth/login', {'username': 'admin', 'password': 'admin'})
    if res and res.get('success'):
        TOKEN = res['data']['token']
        print(f"Logged in successfully.")
        return True
    return False

def run_simulation():
    if not login():
        print("Login failed")
        return

    print("Generating Synthetic Demo Law Firm Data...")
    
    clients = []
    cases = []
    hearings = []
    tasks = []
    invoices = []
    
    # Create 10 Clients
    for i in range(10):
        ctype = random.choice(['individual', 'corporate'])
        client = request('POST', '/clients', {
            'type': ctype,
            'name': f'Demo Client {ctype.capitalize()} {i} {int(time.time())}',
            'email': f'client{i}@demo.local',
            'phone': f'+9230000000{i:02d}',
            'address': f'{i} Demo Street, Law City'
        })
        if client and client.get('success'):
            clients.append(client['data']['id'])
    
    print(f"Created {len(clients)} clients.")
    
    # Create 15 Cases
    for i in range(15):
        client_id = random.choice(clients)
        case = request('POST', '/cases', {
            'clientId': client_id,
            'title': f'Demo Matter {i}',
            'caseType': random.choice(['civil', 'criminal', 'corporate', 'family']),
            'court': random.choice(['High Court', 'Supreme Court', 'District Court']),
            'judge': 'Hon. Judge Demo',
            'status': random.choice(['active', 'pending', 'active']),
            'priority': random.choice(['high', 'medium', 'low'])
        })
        if case and case.get('success'):
            cases.append((case['data']['id'], client_id))
            
    print(f"Created {len(cases)} cases.")
    
    # Create 20 Hearings
    for i in range(20):
        case_id, client_id = random.choice(cases)
        hearing = request('POST', '/hearings', {
            'caseId': case_id,
            'clientId': client_id,
            'title': f'Demo Hearing {i}',
            'hearingDate': f'2030-{(i%12)+1:02d}-01',
            'status': random.choice(['scheduled', 'adjourned', 'attended'])
        })
        if hearing and hearing.get('success'):
            hearings.append(hearing['data']['id'])
            
    print(f"Created {len(hearings)} hearings.")
    
    # Create 25 Tasks
    for i in range(25):
        case_id, client_id = random.choice(cases)
        task = request('POST', '/tasks', {
            'clientId': client_id,
            'caseId': case_id,
            'title': f'Demo Task {i}',
            'dueDate': f'2030-{(i%12)+1:02d}-15',
            'status': random.choice(['todo', 'in-progress', 'completed']),
            'priority': random.choice(['high', 'medium', 'low'])
        })
        if task and task.get('success'):
            tasks.append(task['data']['id'])
            
    print(f"Created {len(tasks)} tasks.")
    
    # Create 10 Invoices
    for i in range(10):
        case_id, client_id = random.choice(cases)
        inv = request('POST', '/finance/invoices', {
            'clientId': client_id,
            'caseId': case_id,
            'issueDate': '2030-01-01',
            'dueDate': '2030-02-01',
            'items': [
                {'description': 'Consultation', 'quantity': 1, 'unitPrice': 1500000},
                {'description': 'Filing Fee', 'quantity': 1, 'unitPrice': 500000}
            ]
        })
        if inv and inv.get('success'):
            invoices.append((inv['data']['id'], client_id, case_id))
            
    print(f"Created {len(invoices)} invoices.")
    
    # Process 5 Payments
    for i in range(5):
        inv_id, client_id, case_id = invoices[i]
        pay = request('POST', '/finance/payments', {
            'invoiceId': inv_id,
            'amount': 500000,
            'date': '2030-01-10',
            'method': 'bank_transfer'
        })
        
    print("Processed 5 payments.")
    
    # Global Search Test
    print("Testing Global Search...")
    search_res = request('GET', '/search?q=Demo')
    if search_res and search_res.get('success'):
        print(f"Global search returned {len(search_res.get('data', []))} results.")
        
    # Check Dashboard Stats
    print("Checking Dashboard Stats...")
    dash = request('GET', '/dashboard/metrics')
    if dash and dash.get('success'):
        print(f"Dashboard Stats: Clients={dash['data'].get('totalClients')}, Cases={dash['data'].get('activeCases')}")

    print("Demo Data Simulation Completed Successfully!")

if __name__ == '__main__':
    run_simulation()
