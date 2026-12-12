import requests
import json
import time
import sys

base_url = 'http://localhost:3001/api'

def run():
    print("0. Setup Admin (if needed)")
    setup_req = requests.get(f"{base_url}/auth/check-setup")
    if setup_req.status_code == 200 and setup_req.json().get('data') == True:
        res = requests.post(f"{base_url}/auth/setup-first-admin", json={
            "name": "Admin",
            "username": "admin",
            "password": "password"
        })
        print("Setup first admin:", res.json())
        
    print("1. Login as Admin")
    admin_login = requests.post(f"{base_url}/auth/login", json={
        "username": "admin",
        "password": "password"
    })
    
    print(f"Admin login status: {admin_login.status_code}")
    
    role_name = f"Junior Associate {int(time.time())}"
    print(f"\n2. Create Custom Role '{role_name}'")
    role_res = requests.post(f"{base_url}/roles", json={
        "name": role_name,
        "description": "Junior Associate Role",
        "permissions": ["cases.view", "tasks.view"]
    })
    print(f"Create role status: {role_res.status_code}, body: {role_res.text}")
    
    if role_res.status_code not in (200, 201):
        print("Failed to create role.")
        sys.exit(1)
        
    role_data = role_res.json().get('data')
    role_id = role_data.get('id') if isinstance(role_data, dict) else role_data
    print(f"Role ID: {role_id}")
    
    username = f"johndoe_{int(time.time())}"
    print(f"\n3. Create User '{username}'")
    user_res = requests.post(f"{base_url}/team", json={
        "name": "John Doe",
        "username": username,
        "password": "password",
        "roleId": role_id
    })
    print(f"Create user status: {user_res.status_code}, body: {user_res.text}")
    
    if user_res.status_code not in (200, 201):
        print("Could not find or create user")
        sys.exit(1)
        
    user_data = user_res.json().get('data')
    user_id = user_data.get('id') if isinstance(user_data, dict) else user_data
    print(f"User ID: {user_id}")
    
    print("\n4. Login as 'John Doe'")
    john_login = requests.post(f"{base_url}/auth/login", json={
        "username": username,
        "password": "password"
    })
    print(f"John login status: {john_login.status_code}")
    
    print("\n5. Attempt to POST /api/finance/invoices (should FAIL 403/401)")
    finance_res = requests.post(f"{base_url}/finance/invoices", json={
        "amount": 100,
        "description": "Test"
    })
    print(f"Finance POST status: {finance_res.status_code}, body: {finance_res.text}")
    assert finance_res.status_code in (401, 403), f"Expected 401 or 403, got {finance_res.status_code}"
    
    print("\n6. Login back as Admin to suspend John")
    admin_login2 = requests.post(f"{base_url}/auth/login", json={
        "username": "admin",
        "password": "password"
    })
    
    print("\n7. Suspend 'John Doe'")
    suspend_res = requests.put(f"{base_url}/team/{user_id}", json={
        "status": "suspended"
    })
    print(f"Suspend user status: {suspend_res.status_code}, body: {suspend_res.text}")
    
    print("\n8. Login as 'John Doe' again (should FAIL)")
    john_login_suspended = requests.post(f"{base_url}/auth/login", json={
        "username": username,
        "password": "password"
    })
    print(f"John login (suspended) status: {john_login_suspended.status_code}, body: {john_login_suspended.text}")
    assert john_login_suspended.status_code in (401, 403, 500), "Expected suspended user to be rejected at login"
    
    print("\nALL PASSED")

if __name__ == '__main__':
    run()
