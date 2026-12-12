import requests
import json
import time
import os

base_url = 'http://localhost:3001/api'

def run():
    print("1. Create Dummy Client")
    client_res = requests.post(f"{base_url}/clients", json={
        "name": "Finance E2E Corp",
        "email": "finance@e2e.com",
        "phone": "03001234567",
        "type": "corporate",
        "status": "active"
    })
    client_data = client_res.json()
    if not client_data.get('success'):
        print("Failed to create client:", client_data)
        return
    client_id = client_data['data']['id']
    print("Client ID:", client_id)

    print("2. Create Dummy Case")
    case_res = requests.post(f"{base_url}/cases", json={
        "title": "E2E Finance Dispute",
        "caseNumber": "FIN-2026-001",
        "status": "open",
        "type": "civil",
        "clientId": client_id
    })
    case_data = case_res.json()
    if not case_data.get('success'):
        print("Failed to create case:", case_data)
        return
    case_id = case_data['data']['id']
    print("Case ID:", case_id)

    print("3. Create Invoice")
    invoice_payload = {
        "clientId": client_id,
        "caseId": case_id,
        "issueDate": "2026-09-24",
        "dueDate": "2026-10-24",
        "items": [
            {
                "description": "Initial Consultation",
                "quantity": 1,
                "unitPrice": 50000  # 500.00 PKR
            },
            {
                "description": "Filing Fee",
                "quantity": 1,
                "unitPrice": 25000  # 250.00 PKR
            }
        ]
    }
    inv_res = requests.post(f"{base_url}/finance/invoices", json=invoice_payload)
    inv_data = inv_res.json()
    if not inv_data.get('success'):
        print("Failed to create invoice:", inv_data)
        return
    
    invoice_id = inv_data['data']['id']
    total = inv_data['data']['total']
    print(f"Invoice ID: {invoice_id}")
    print(f"Total Paisa (Expected 75000): {total}")

    print("4. Partial Payment")
    payment_res = requests.post(f"{base_url}/finance/payments", json={
        "invoiceId": invoice_id,
        "clientId": client_id,
        "caseId": case_id,
        "amount": 50000,
        "method": "bank-transfer"
    })
    if not payment_res.json().get('success'):
        print("Payment 1 failed:", payment_res.json())
        return
    
    print("5. Verify Partial Balance")
    inv_verify = requests.get(f"{base_url}/finance/invoices/{invoice_id}").json()
    print("Status:", inv_verify['data']['status'])
    print("Amount Paid:", inv_verify['data']['amountPaid'])
    print("Balance Due:", inv_verify['data']['balanceDue'])

    print("6. Final Payment")
    payment2_res = requests.post(f"{base_url}/finance/payments", json={
        "invoiceId": invoice_id,
        "clientId": client_id,
        "caseId": case_id,
        "amount": 25000,
        "method": "cash"
    })
    if not payment2_res.json().get('success'):
        print("Payment 2 failed:", payment2_res.json())
        return

    print("7. Verify Full Payment")
    inv_verify2 = requests.get(f"{base_url}/finance/invoices/{invoice_id}").json()
    print("Status:", inv_verify2['data']['status'])
    print("Amount Paid:", inv_verify2['data']['amountPaid'])
    print("Balance Due:", inv_verify2['data']['balanceDue'])

    print("8. Negative Test - Overpayment")
    over_res = requests.post(f"{base_url}/finance/payments", json={
        "invoiceId": invoice_id,
        "clientId": client_id,
        "caseId": case_id,
        "amount": 10000,
        "method": "cash"
    })
    print("Overpayment attempt success:", over_res.json().get('success', False))

    print("9. Create Expense")
    exp_res = requests.post(f"{base_url}/finance/expenses", json={
        "category": "court-fee",
        "amount": 15000,
        "date": "2026-09-24",
        "description": "Filing court docs"
    })
    if not exp_res.json().get('success'):
        print("Expense creation failed:", exp_res.json())
        return
    print("Expense created:", exp_res.json()['data']['id'])

    print("10. Verify Case Financial Summary")
    case_fin = requests.get(f"{base_url}/finance/case/{case_id}").json()
    print("Case Summary:", case_fin.get('data'))

    print("DONE. Finance workflow completely tested.")

if __name__ == '__main__':
    run()
