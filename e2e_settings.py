import requests
import json
import time
import sys

base_url = 'http://localhost:3001/api'

def run():
    print("0. Setup Admin (if needed)")
    session = requests.Session()
    setup_req = session.get(f"{base_url}/auth/check-setup")
    if setup_req.status_code == 200 and setup_req.json().get('data') == True:
        res = session.post(f"{base_url}/auth/setup-first-admin", json={
            "name": "Admin",
            "username": "admin",
            "password": "password"
        })
        print("Setup first admin:", res.json())
        
    print("1. Login as Admin")
    admin_session = requests.Session()
    admin_login = admin_session.post(f"{base_url}/auth/login", json={
        "username": "admin",
        "password": "password"
    })
    print(f"Admin login status: {admin_login.status_code}")
    
    print("\n2. Create Custom Role without settings permissions")
    role_name = f"No Settings Role {int(time.time())}"
    role_res = admin_session.post(f"{base_url}/roles", json={
        "name": role_name,
        "description": "Role without settings access",
        "permissions": ["cases.view"]
    })
    
    if role_res.status_code not in (200, 201):
        print("Failed to create role.")
        sys.exit(1)
        
    role_data = role_res.json().get('data')
    role_id = role_data.get('id') if isinstance(role_data, dict) else role_data
    
    username = f"dummy_{int(time.time())}"
    print(f"\n3. Create Dummy User '{username}'")
    user_res = admin_session.post(f"{base_url}/team", json={
        "name": "Dummy User",
        "username": username,
        "password": "password",
        "roleId": role_id
    })
    
    if user_res.status_code not in (200, 201):
        print("Failed to create user.")
        sys.exit(1)
        
    print(f"\nLogin as Dummy User '{username}'")
    dummy_session = requests.Session()
    dummy_login = dummy_session.post(f"{base_url}/auth/login", json={
        "username": username,
        "password": "password"
    })
    
    print("\nTest RBAC: Dummy user fetch settings (should fail 403)")
    dummy_fetch = dummy_session.get(f"{base_url}/settings")
    if dummy_fetch.status_code not in (401, 403):
        print(f"Expected 401 or 403, got {dummy_fetch.status_code}")
        sys.exit(1)
        
    print("\nTest RBAC: Dummy user update settings (should fail 403)")
    dummy_update = dummy_session.post(f"{base_url}/settings/batch", json={
        "settings": [{"key": "system.autoBackup", "value": "true", "category": "system"}]
    })
    if dummy_update.status_code not in (401, 403):
        print(f"Expected 401 or 403, got {dummy_update.status_code}")
        sys.exit(1)
        
    print("\n4. As Admin, fetch settings (must re-login due to backend singleton session)")
    admin_login_again = admin_session.post(f"{base_url}/auth/login", json={
        "username": "admin",
        "password": "password"
    })
    
    admin_fetch = admin_session.get(f"{base_url}/settings")
    if admin_fetch.status_code != 200:
        print(f"Failed to fetch settings as Admin. Code: {admin_fetch.status_code}, body: {admin_fetch.text}")
        sys.exit(1)
        
    print("\n5. Save a test setting")
    admin_update = admin_session.post(f"{base_url}/settings/batch", json={
        "settings": [{"key": "system.autoBackup", "value": "true", "category": "system"}]
    })
    if admin_update.status_code not in (200, 201):
        print("Failed to update settings as Admin")
        sys.exit(1)
        
    print("\n6. Fetch again and verify setting persists")
    admin_fetch_2 = admin_session.get(f"{base_url}/settings")
    settings_data = admin_fetch_2.json().get('data', [])
    auto_backup_setting = next((s for s in settings_data if s.get('key') == 'system.autoBackup'), None)
    if not auto_backup_setting or auto_backup_setting.get('value') != 'true':
        print("Setting did not persist")
        sys.exit(1)
        
    print("\n7. Attempt to fetch AI API Key directly")
    ai_key_setting = next((s for s in settings_data if s.get('key') == 'ai_deepseek_api_key'), None)
    if ai_key_setting:
        print("AI API Key is exposed in /api/settings!")
        sys.exit(1)
    else:
        print("AI API Key is NOT exposed. OK.")
        
    print("\n8. Post a new API key to /api/ai/settings")
    ai_settings = admin_session.post(f"{base_url}/ai/settings", json={
        "provider": "deepseek",
        "key": "test_deepseek_key_123"
    })
    if ai_settings.status_code not in (200, 201):
        print("Failed to update AI settings")
        sys.exit(1)
        
    print("\nVerify /api/ai/configured returns true")
    ai_configured = admin_session.get(f"{base_url}/ai/configured")
    if ai_configured.status_code != 200 or ai_configured.json().get('data') != True:
        print("AI is not marked as configured")
        sys.exit(1)
        
    print("\nALL PASSED")

if __name__ == '__main__':
    run()
