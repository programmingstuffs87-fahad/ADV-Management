import requests
import time
import sys

base_url = 'http://localhost:3001/api'

def run():
    session = requests.Session()
    
    print("0. Setup Admin (if needed)")
    try:
        setup_req = session.get(f"{base_url}/auth/check-setup")
        if setup_req.status_code == 200 and setup_req.json().get('data') == True:
            res = session.post(f"{base_url}/auth/setup-first-admin", json={
                "name": "Admin",
                "username": "admin",
                "password": "password"
            })
            print("Setup first admin:", res.text)
    except Exception as e:
        print(f"Setup check failed: {e}")
        raise

    print("1. Hit /api/auth/login as admin.")
    admin_login = session.post(f"{base_url}/auth/login", json={
        "username": "admin",
        "password": "password"
    })
    print(f"Admin login status: {admin_login.status_code}")
    if admin_login.status_code != 200:
        raise Exception(f"Admin login failed: {admin_login.text}")
        
    # We may need to pass auth token as header if session cookie isn't used
    auth_data = admin_login.json().get('data', {})
    token = auth_data.get('token')
    if token:
        session.headers.update({'Authorization': f'Bearer {token}'})
    else:
        # Sometimes user relies on setting x-user-id directly
        user_id = auth_data.get('user', {}).get('id') if isinstance(auth_data.get('user'), dict) else auth_data.get('id')
        if user_id:
            session.headers.update({'x-user-id': str(user_id)})

    print("2. Hit the API to create a unique test Client")
    timestamp = int(time.time())
    client_name = f"Searchable Client {timestamp}"
    client_res = session.post(f"{base_url}/clients", json={
        "name": client_name,
        "type": "individual",
        "phone": f"0300{timestamp % 10000000:07d}",
        "email": f"search{timestamp}@example.com"
    })
    
    if client_res.status_code not in (200, 201):
        raise Exception(f"Failed to create client: {client_res.text}")
        
    client_data = client_res.json().get('data', {})
    client_id = client_data.get('id') if isinstance(client_data, dict) else client_data
    print(f"Created client {client_id}: {client_name}")
    
    print("3. Wait 1-2 seconds.")
    time.sleep(2)
    
    print("4. Hit /api/search with q=Searchable Client. Assert it is returned with the correct type 'client'.")
    search_res = session.get(f"{base_url}/search", params={"q": client_name})
    if search_res.status_code != 200:
        raise Exception(f"Search failed: {search_res.text}")
        
    search_data = search_res.json().get('data', [])
    found_client = any(item.get('type') == 'client' and item.get('id') == client_id for item in search_data)
    print(f"Found client in search? {found_client}")
    if not found_client:
        raise Exception(f"Client {client_id} not found in search results: {search_data}")

    print("5. Create a test Case linked to that client, search for the Case Title. Assert it is found.")
    case_title = f"Searchable Case {timestamp}"
    case_res = session.post(f"{base_url}/cases", json={
        "clientId": client_id,
        "title": case_title,
        "caseType": "civil",
        "priority": "high",
        "status": "active"
    })
    
    if case_res.status_code not in (200, 201):
        raise Exception(f"Failed to create case: {case_res.text}")
        
    case_data = case_res.json().get('data', {})
    case_id = case_data.get('id') if isinstance(case_data, dict) else case_data
    print(f"Created case {case_id}: {case_title}")
    
    time.sleep(2)
    
    case_search_res = session.get(f"{base_url}/search", params={"q": case_title})
    if case_search_res.status_code != 200:
        raise Exception(f"Search for case failed: {case_search_res.text}")
        
    case_search_data = case_search_res.json().get('data', [])
    found_case = any(item.get('type') == 'case' and item.get('id') == case_id for item in case_search_data)
    print(f"Found case in search? {found_case}")
    if not found_case:
        raise Exception(f"Case {case_id} not found in search results: {case_search_data}")
        
    print("6. Create a dummy user with NO cases.view or clients.view permissions.")
    role_name = f"NoView Role {timestamp}"
    role_res = session.post(f"{base_url}/roles", json={
        "name": role_name,
        "description": "Role with no view permissions",
        "permissions": []
    })
    if role_res.status_code not in (200, 201):
        raise Exception(f"Failed to create role: {role_res.text}")
        
    role_data = role_res.json().get('data', {})
    role_id = role_data.get('id') if isinstance(role_data, dict) else role_data
    
    username = f"dummy_{timestamp}"
    user_res = session.post(f"{base_url}/team", json={
        "name": "Dummy User",
        "username": username,
        "password": "password",
        "roleId": role_id
    })
    if user_res.status_code not in (200, 201):
        raise Exception(f"Failed to create user: {user_res.text}")
        
    print(f"Created user {username}")
    
    print("7. Log in as that user and search for the same case. Verify they get empty results (or are blocked entirely).")
    dummy_session = requests.Session()
    dummy_login = dummy_session.post(f"{base_url}/auth/login", json={
        "username": username,
        "password": "password"
    })
    if dummy_login.status_code != 200:
        raise Exception(f"Dummy login failed: {dummy_login.text}")
        
    dummy_auth_data = dummy_login.json().get('data', {})
    dummy_token = dummy_auth_data.get('token')
    if dummy_token:
        dummy_session.headers.update({'Authorization': f'Bearer {dummy_token}'})
    else:
        dummy_user_id = dummy_auth_data.get('user', {}).get('id') if isinstance(dummy_auth_data.get('user'), dict) else dummy_auth_data.get('id')
        if dummy_user_id:
            dummy_session.headers.update({'x-user-id': str(dummy_user_id)})
        
    dummy_search_res = dummy_session.get(f"{base_url}/search", params={"q": case_title})
    print(f"Dummy search status: {dummy_search_res.status_code}")
    if dummy_search_res.status_code == 200:
        dummy_search_data = dummy_search_res.json().get('data', [])
        found_case_dummy = any(item.get('type') == 'case' and item.get('id') == case_id for item in dummy_search_data)
        if found_case_dummy:
            raise Exception("Security violation: Dummy user found the case!")
        else:
            print("Verified: Dummy user did not find the case.")
    else:
        print(f"Dummy search returned error (expected if blocked): {dummy_search_res.status_code}")

    print("ALL E2E SEARCH TESTS PASSED")

def main():
    delay = 5
    attempts = 0
    while True:
        attempts += 1
        try:
            print(f"\n--- Attempt {attempts} ---")
            run()
            print("Successfully completed testing.")
            break
        except Exception as e:
            print(f"Attempt {attempts} failed: {e}")
            print(f"Retrying in {delay} seconds...")
            time.sleep(delay)

if __name__ == '__main__':
    main()
