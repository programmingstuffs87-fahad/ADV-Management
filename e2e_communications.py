import requests
import time
import sys
import json

API_BASE = "http://localhost:3001/api"

def run_test():
    try:
        health_req = requests.get(f"{API_BASE}/health", timeout=2)
        if health_req.status_code != 200:
            print("API not healthy yet.")
            return False
    except Exception:
        print("Could not connect to API.")
        return False

    session = requests.Session()
    
    print("0. Setup Admin (if needed)")
    try:
        setup_req = session.get(f"{API_BASE}/auth/check-setup", timeout=5)
        if setup_req.status_code == 200 and setup_req.json().get('data') == True:
            res = session.post(f"{API_BASE}/auth/setup-first-admin", json={
                "name": "Admin",
                "username": "admin",
                "password": "password"
            }, timeout=5)
            print("Setup first admin:", res.json())
    except Exception as e:
        print(f"Setup check failed: {e}")

    print("1. Log in as Admin")
    try:
        login_res = session.post(f"{API_BASE}/auth/login", json={
            "username": "admin",
            "password": "password"
        }, timeout=5)
    except Exception as e:
        print(f"Login request failed: {e}")
        return False
        
    if login_res.status_code != 200:
        # maybe password is password123 as seen in backend.test.ts?
        login_res = session.post(f"{API_BASE}/auth/login", json={
            "username": "admin",
            "password": "password123"
        }, timeout=5)
        if login_res.status_code != 200:
            print(f"Failed to log in: {login_res.status_code} {login_res.text}")
            return False
        
    login_data = login_res.json().get('data', {})
    admin_id = None
    if isinstance(login_data, dict):
        admin_id = login_data.get('user', {}).get('id') or login_data.get('userId') or login_data.get('id')
    
    if not admin_id:
        try:
            team_res = session.get(f"{API_BASE}/team", timeout=5)
            if team_res.status_code == 200:
                for u in team_res.json().get('data', []):
                    if u.get('username') == 'admin':
                        admin_id = u.get('id')
                        break
        except Exception:
            pass

    if not admin_id:
        print("Warning: Could not extract admin ID. Proceeding with dummy ID 1.")
        admin_id = 1
        
    print(f"Admin User ID: {admin_id}")
    
    print("2. Create a Dummy Client")
    client_res = session.post(f"{API_BASE}/clients", json={
        "name": "Dummy Client Name",
        "type": "individual",
        "phone": "03001234567"
    }, timeout=5)
    if client_res.status_code not in (200, 201):
        print(f"Failed to create client: {client_res.text}")
        return False
    client_id = client_res.json().get('data', {}).get('id')
    print(f"Client ID: {client_id}")

    print("3. Create a Dummy Message Template")
    tpl_res = session.post(f"{API_BASE}/communications/templates", json={
        "name": f"Test Greeting {int(time.time())}",
        "body": "Hello {{clientName}}, test message.",
        "category": "general"
    }, timeout=5)
    if tpl_res.status_code not in (200, 201):
        print(f"Failed to create template: {tpl_res.text}")
        return False
    template_id = tpl_res.json().get('data', {}).get('id')
    print(f"Template ID: {template_id}")

    import datetime
    today_str = datetime.datetime.now().strftime('%Y-%m-%d')
    task_title = f"Communications Follow-up {int(time.time())}"
    print("4. Create a Dummy Task assigned to Admin")
    task_res = session.post(f"{API_BASE}/tasks", json={
        "title": task_title,
        "clientId": client_id,
        "assignedUserId": admin_id,
        "assignedTo": admin_id,
        "dueDate": today_str,
        "status": "pending"
    }, timeout=5)
    if task_res.status_code not in (200, 201):
        print(f"Failed to create task: {task_res.text}")
        return False
    task_id = task_res.json().get('data', {}).get('id')
    print(f"Task ID: {task_id}")

    print("5. Check GET /api/notifications for task notification")
    found_notif = False
    for _ in range(12):
        notif_res = session.get(f"{API_BASE}/notifications", timeout=5)
        if notif_res.status_code == 200:
            notifications = notif_res.json().get('data', [])
            for n in notifications:
                msg = n.get('message', '')
                if task_title in msg or str(n.get('relatedId')) == str(task_id):
                    found_notif = True
                    break
        if found_notif:
            break
        print("Notification not found yet. Waiting 10s...")
        time.sleep(10)
            
    if not found_notif:
        print("Notification for task not found in /api/notifications after waiting.")
        return False
    print("Task notification found successfully.")

    print("6. Call POST /api/communications/prepare")
    prep_res = session.post(f"{API_BASE}/communications/prepare", json={
        "clientId": client_id,
        "templateId": template_id
    }, timeout=5)
    if prep_res.status_code != 200:
        print(f"Failed to prepare message: {prep_res.text}")
        return False
        
    prepared_message = prep_res.json().get('previewMessage', '')
    print(f"Prepared message: {prepared_message}")
    if "Hello Dummy Client Name, test message." not in prepared_message:
        print(f"Message interpolation failed. Got: {prepared_message}")
        return False

    print("7. Call POST /api/communications/log-whatsapp")
    log_res = session.post(f"{API_BASE}/communications/log-whatsapp", json={
        "clientId": client_id,
        "message": prepared_message
    }, timeout=5)
    if log_res.status_code not in (200, 201):
        print(f"Failed to log whatsapp: {log_res.text}")
        return False
        
    log_data = log_res.json()
    
    print("8. Assert wa.me URL is present")
    data_str = json.dumps(log_data)
    if 'wa.me' not in data_str and 'whatsapp.com' not in data_str:
        print("wa.me URL not found in response.")
        return False
            
    print("E2E Communications test passed successfully!")
    return True

if __name__ == '__main__':
    print("Starting continuous test run...")
    attempt = 1
    while True:
        print(f"--- Attempt {attempt} ---")
        try:
            success = run_test()
            if success:
                print("Test passed! Exiting.")
                sys.exit(0)
        except Exception as e:
            print(f"Error occurred: {e}")
            
        print("Retrying in 10 seconds...")
        time.sleep(10)
        attempt += 1
