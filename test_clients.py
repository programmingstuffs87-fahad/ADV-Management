import urllib.request
import urllib.parse
import json

BASE_URL = 'http://localhost:3001/api'

req = urllib.request.Request(BASE_URL + '/auth/login', data=json.dumps({'username': 'admin', 'password': 'password'}).encode(), headers={'Content-Type': 'application/json'}, method='POST')
res = urllib.request.urlopen(req)
token = json.loads(res.read())['data']['token']
print("Token:", token[:10])

req2 = urllib.request.Request(BASE_URL + '/clients', data=json.dumps({'name': 'Test Client', 'type': 'individual'}).encode(), headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token}, method='POST')
res2 = urllib.request.urlopen(req2, timeout=2)
print(res2.read().decode())
