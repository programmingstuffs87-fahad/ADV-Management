import sys
import io
import json
import urllib.request
import urllib.error
import time

try:
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')
except Exception:
    pass

BASE_URL = "http://localhost:3001/api"

def request(method, path, body=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as resp:
            status = resp.status
            resp_body = resp.read().decode("utf-8")
            try:
                return status, json.loads(resp_body)
            except Exception:
                return status, resp_body
    except urllib.error.HTTPError as e:
        resp_body = e.read().decode("utf-8")
        try:
            return e.code, json.loads(resp_body)
        except Exception:
            return e.code, resp_body
    except Exception as e:
        return 500, {"error": str(e)}

def run_tests():
    print("==================================================")
    print("  LEXPRO ENTERPRISE AUTH & SECURITY E2E TEST SUITE")
    print("==================================================")
    
    # 1. Setup check & Re-entry blocked
    print("\n[TEST 1] Setup Check & Re-entry Prevention...")
    code, res = request("GET", "/auth/check-setup")
    assert code == 200, f"Expected 200, got {code}: {res}"
    assert res.get("data") is False, f"Expected setupRequired to be False (admin exists), got {res}"
    print("  ✓ Setup check correctly reports setupRequired=False")

    code, res = request("POST", "/auth/setup-first-admin", {
        "name": "Intruder Admin",
        "username": "intruder",
        "password": "intruderpassword123"
    })
    assert code == 400 or (code == 200 and not res.get("success")), f"Expected 400 Bad Request for duplicate setup, got {code}: {res}"
    print("  ✓ Re-entry into setup is strictly blocked")

    # 2. Admin Login & Bearer Token Issuance
    print("\n[TEST 2] Admin Login & Bearer Token Issuance...")
    code, res = request("POST", "/auth/login", {"username": "admin", "password": "wrongpassword"})
    assert code == 401, f"Expected 401 for wrong password, got {code}: {res}"
    print("  ✓ Invalid password rejected with 401")

    code, res = request("POST", "/auth/login", {"username": "admin", "password": "password"})
    assert code == 200 and res.get("success"), f"Admin login failed: {code} {res}"
    admin_session = res.get("data", {})
    admin_token = admin_session.get("token")
    assert admin_token, "No token returned for admin session"
    assert admin_session.get("roleName") in ["Administrator", "Admin"], f"Unexpected role: {admin_session.get('roleName')}"
    assert "*" in admin_session.get("permissions", []), "Admin missing wildcard '*' permission"
    print(f"  ✓ Admin logged in successfully with token: {admin_token[:8]}...")

    # Verify Bearer token authorization
    code, res = request("GET", "/auth/session", token=admin_token)
    assert code == 200 and res.get("data", {}).get("userId") == admin_session["userId"], f"Session fetch mismatch: {res}"
    print("  ✓ Bearer token resolves admin session correctly")

    # 3. Create / ensure secondary user with limited role
    print("\n[TEST 3] Multi-Session Isolation & Request-Scoped Context...")
    # Find or create a limited role
    code, res = request("GET", "/roles", token=admin_token)
    roles_list = res.get("data", []) if isinstance(res.get("data"), list) else []
    non_admin_role = next((r for r in roles_list if r.get("name") not in ["Administrator", "Admin"]), None)
    
    if not non_admin_role:
        code, res = request("POST", "/roles", {
            "name": "Junior Associate",
            "description": "Restricted Associate Role",
            "permissions": ["cases.view", "clients.view"]
        }, token=admin_token)
        non_admin_role = res.get("data", {})
    
    role_id = non_admin_role.get("id")
    print(f"  ✓ Using non-admin role: {non_admin_role.get('name')} ({role_id})")

    # Ensure secondary test user exists
    sec_username = "testassociate"
    code, res = request("GET", f"/team?search={sec_username}", token=admin_token)
    users = res.get("data", []) if isinstance(res.get("data"), list) else []
    sec_user = next((u for u in users if u.get("username") == sec_username), None)

    if not sec_user:
        code, res = request("POST", "/team", {
            "name": "Test Associate",
            "username": sec_username,
            "password": "associatepassword123",
            "roleId": role_id,
            "email": "associate@lexpro.local",
            "phone": "03001112233",
            "status": "active"
        }, token=admin_token)
        assert code == 200, f"Failed to create secondary user: {code} {res}"
        code, res = request("GET", f"/team?search={sec_username}", token=admin_token)
        users = res.get("data", [])
        sec_user = next(u for u in users if u.get("username") == sec_username)
    else:
        # Reset password to known
        request("POST", f"/team/{sec_user['id']}/change-password", {"newPassword": "associatepassword123"}, token=admin_token)
        request("POST", f"/team/{sec_user['id']}/status", {"status": "active"}, token=admin_token)

    # Login as secondary user
    code, res = request("POST", "/auth/login", {"username": sec_username, "password": "associatepassword123"})
    assert code == 200 and res.get("success"), f"Secondary user login failed: {code} {res}"
    sec_session = res.get("data", {})
    sec_token = sec_session.get("token")
    assert sec_token and sec_token != admin_token, "Secondary token must be distinct from admin token"
    print(f"  ✓ Secondary user logged in with distinct token: {sec_token[:8]}...")

    # Verify session isolation between Admin and Secondary User
    code_a, res_a = request("GET", "/auth/session", token=admin_token)
    code_b, res_b = request("GET", "/auth/session", token=sec_token)
    assert res_a["data"]["userId"] == admin_session["userId"], "Admin session corrupted by secondary session"
    assert res_b["data"]["userId"] == sec_user["id"], "Secondary session corrupted by admin session"
    print("  ✓ Simultaneous multi-session isolation verified (Token A != Token B)")

    # Verify RBAC enforcement between sessions
    code, res = request("GET", "/settings", token=admin_token)
    assert code == 200, f"Admin must have settings access, got {code}"
    code, res = request("POST", "/roles", {"name": "Hacker Role", "permissions": []}, token=sec_token)
    assert code in [401, 403], f"Secondary user must be forbidden from creating roles, got {code}"
    print("  ✓ RBAC permission enforcement verified: Admin allowed, Secondary user forbidden (403)")

    # 4. Lock & Unlock Flow
    print("\n[TEST 4] Lock Screen & Session Unlock Flow...")
    code, res = request("POST", "/auth/lock", token=sec_token)
    assert code == 200, f"Lock failed: {code} {res}"
    print("  ✓ Lock request succeeded for secondary user")

    # While locked, protected endpoints should return 423
    code, res = request("GET", "/clients", token=sec_token)
    assert code == 423, f"Expected 423 Session Locked, got {code}: {res}"
    print("  ✓ Protected endpoint correctly blocked with 423 Locked")

    # Admin session must remain unlocked concurrently!
    code, res = request("GET", "/clients", token=admin_token)
    assert code == 200, f"Admin session should NOT be locked! Got {code}"
    print("  ✓ Admin session unaffected by secondary user lock")

    # Unlock with incorrect password
    code, res = request("POST", "/auth/unlock", {"password": "wrongpassword"}, token=sec_token)
    assert code == 401, f"Expected 401 for wrong unlock password, got {code}: {res}"
    print("  ✓ Unlock rejected with wrong password")

    # Unlock with correct password
    code, res = request("POST", "/auth/unlock", {"password": "associatepassword123"}, token=sec_token)
    assert code == 200 and res.get("success"), f"Unlock failed: {code} {res}"
    print("  ✓ Session unlocked successfully")

    code, res = request("GET", "/clients", token=sec_token)
    assert code == 200, f"Expected 200 after unlock, got {code}: {res}"
    print("  ✓ Protected endpoint accessible again after unlock")

    # 5. Profile Update & Self-Privilege Escalation Prevention
    print("\n[TEST 5] Profile Update & Self-Privilege Escalation Prevention...")
    code, res = request("POST", "/auth/profile", {
        "name": "Updated Associate Name",
        "phone": "03009998877",
        "jobTitle": "Lead Associate",
        # Attack: Attemping privilege escalation
        "role": "Administrator",
        "roleId": admin_session["roleId"],
        "status": "active"
    }, token=sec_token)
    assert code == 200, f"Profile update failed: {code} {res}"

    # Verify updated personal details, and verify role was NOT escalated
    code, res = request("GET", "/auth/session", token=sec_token)
    sess = res.get("data", {})
    user_info = sess.get("user", {})
    assert user_info.get("name") == "Updated Associate Name", f"Name not updated: {user_info}"
    assert sess.get("roleName") != "Administrator", "CRITICAL SECURITY BREACH: Role was escalated via profile update!"
    assert "*" not in sess.get("permissions", []), "CRITICAL: Permissions escalated via profile update!"
    print("  ✓ Profile personal info updated; Self-privilege escalation strictly prevented")

    # 6. Password Change Policy
    print("\n[TEST 6] Password Change Policy & Verification...")
    # Wrong old password
    code, res = request("POST", "/auth/change-password", {
        "currentPassword": "wrongpassword",
        "newPassword": "newValidPassword123"
    }, token=sec_token)
    assert code == 401, f"Expected 401 for wrong current password, got {code}: {res}"
    print("  ✓ Password change rejected with wrong current password")

    # Short password (< 8 chars)
    code, res = request("POST", "/auth/change-password", {
        "currentPassword": "associatepassword123",
        "newPassword": "short"
    }, token=sec_token)
    assert code == 400, f"Expected 400 for password < 8 characters, got {code}: {res}"
    print("  ✓ Password change rejected for password < 8 chars")

    # Valid change
    code, res = request("POST", "/auth/change-password", {
        "currentPassword": "associatepassword123",
        "newPassword": "newSecretPassword123"
    }, token=sec_token)
    assert code == 200, f"Valid password change failed: {code} {res}"
    print("  ✓ Password changed successfully")

    # Try login with old password
    code, res = request("POST", "/auth/login", {"username": sec_username, "password": "associatepassword123"})
    assert code == 401, f"Expected 401 logging in with old password, got {code}"
    print("  ✓ Old password no longer valid")

    # Login with new password
    code, res = request("POST", "/auth/login", {"username": sec_username, "password": "newSecretPassword123"})
    assert code == 200 and res.get("success"), f"Login with new password failed: {code}"
    sec_token = res["data"]["token"]
    print("  ✓ Logged in with new password")

    # Restore password back to initial for idempotency
    code, res = request("POST", "/auth/change-password", {
        "currentPassword": "newSecretPassword123",
        "newPassword": "associatepassword123"
    }, token=sec_token)
    assert code == 200, "Failed to restore password"

    # 7. User Suspension & Immediate Token Revocation
    print("\n[TEST 7] User Suspension & Immediate Token Revocation...")
    code, res = request("POST", f"/team/{sec_user['id']}/status", {"status": "suspended"}, token=admin_token)
    assert code == 200, f"Failed to suspend user: {code} {res}"
    print("  ✓ Secondary user suspended by Admin")

    # Immediate request with existing token must fail
    code, res = request("GET", "/clients", token=sec_token)
    assert code in [401, 403], f"Expected 401/403 for suspended user active token, got {code}: {res}"
    print("  ✓ Active token immediately invalidated upon suspension")

    # Login attempt while suspended must fail
    code, res = request("POST", "/auth/login", {"username": sec_username, "password": "associatepassword123"})
    assert code in [401, 403], f"Suspended user login must be blocked, got {code}: {res}"
    print("  ✓ Login attempt by suspended user blocked")

    # Reactivate user
    request("POST", f"/team/{sec_user['id']}/status", {"status": "active"}, token=admin_token)
    print("  ✓ Secondary user reactivated")

    # 8. Sole Administrator Protection
    print("\n[TEST 8] Sole Administrator Protection...")
    code, res = request("POST", f"/team/{admin_session['userId']}/status", {"status": "suspended"}, token=admin_token)
    assert code in [400, 500] or (code == 200 and not res.get("success")), f"Disabling the sole admin must be blocked! Got {code}: {res}"
    print("  ✓ System successfully blocked suspension of the last remaining Administrator")

    # 9. Brute Force Rate Limiting
    print("\n[TEST 9] Brute Force Rate Limiting...")
    brute_user = f"brute_target_{int(time.time())}"
    locked_out = False
    for i in range(1, 7):
        code, res = request("POST", "/auth/login", {"username": brute_user, "password": f"wrong_{i}"})
        if code == 429:
            locked_out = True
            print(f"  ✓ Brute-force lockout triggered at attempt {i} (HTTP 429: {res.get('error')})")
            break
        time.sleep(0.1)
    assert locked_out, "Expected account lockout (HTTP 429) after repeated failed attempts"

    # 10. Logout Flow
    print("\n[TEST 10] Logout Flow...")
    code, res = request("POST", "/auth/logout", token=admin_token)
    assert code == 200, f"Logout failed: {code} {res}"
    print("  ✓ Logout completed")

    # Check session after logout
    code, res = request("GET", "/auth/session", token=admin_token)
    assert code == 200 and res.get("data") is None, f"Expected null session after logout, got {res}"
    print("  ✓ Session token destroyed; subsequent queries return null session")

    print("\n==================================================")
    print("  ALL AUTH & SECURITY E2E TESTS PASSED (10/10)!")
    print("==================================================")

if __name__ == "__main__":
    try:
        run_tests()
    except Exception as e:
        print(f"\n❌ E2E TEST FAILED: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
