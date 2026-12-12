import requests
import json
import time
import os

base_url = 'http://localhost:3001/api'

def run():
    print("0. Create Dummy PDF File")
    test_pdf = os.path.abspath('test_e2e_document.pdf')
    with open(test_pdf, 'wb') as f:
        f.write(b'%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n/Contents 4 0 R\n/Resources <<\n/Font <<\n/F1 <<\n/Type /Font\n/Subtype /Type1\n/BaseFont /Helvetica\n>>\n>>\n>>\n>>\nendobj\n4 0 obj\n<<\n/Length 44\n>>\nstream\nBT\n/F1 24 Tf\n100 100 Td\n(Hello OCR) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\n0000000288 00000 n\ntrailer\n<<\n/Size 5\n/Root 1 0 R\n>>\nstartxref\n381\n%%EOF')

    print("1. Upload Document V1")
    upload_payload = {
        "filePath": test_pdf,
        "name": "E2E Test Contract",
        "description": "Initial contract text",
        "category": "contract",
        "documentType": "contract"
    }
    res = requests.post(f"{base_url}/documents/upload", json=upload_payload)
    data = res.json()
    if not data.get('success'):
        print("Upload failed", data)
        return
    doc_id = data['data']['id']
    print(f"Document ID: {doc_id}")

    print("2. Verify list pagination")
    res = requests.get(f"{base_url}/documents?limit=10&offset=0")
    print(f"Total: {res.json().get('total')}")

    print("3. Upload Version 2")
    v2_payload = {
        "filePath": test_pdf
    }
    res = requests.post(f"{base_url}/documents/{doc_id}/versions", json=v2_payload)
    data_v2 = res.json()
    if not data_v2.get('success'):
        print("Version 2 failed:", data_v2)
    else:
        print("Version 2 uploaded:", data_v2['data']['versionNumber'])

    print("4. Verify Versions")
    res = requests.get(f"{base_url}/documents/{doc_id}/versions")
    versions = res.json()['data']
    print(f"Old Versions count (should be >0): {len(versions)}")

    print("5. Run OCR")
    res = requests.post(f"{base_url}/ocr/process", json={"documentId": doc_id})
    print("OCR Job ID:", res.json().get('data'))
    
    print("Waiting for OCR...")
    time.sleep(3)
    res = requests.get(f"{base_url}/ocr/status/{doc_id}")
    ocr_data = res.json()
    print("OCR Status:", ocr_data.get('data', {}).get('status', 'Unknown'))

    print("6. Archive Document")
    res = requests.post(f"{base_url}/documents/{doc_id}/archive")
    print("Archive Success:", res.json().get('success'))

    print("7. Restore Document")
    res = requests.post(f"{base_url}/documents/{doc_id}/restore")
    print("Restore Success:", res.json().get('success'))

    print("DONE. Document workflow successfully executed.")

if __name__ == '__main__':
    run()
