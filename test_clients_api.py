import urllib.request
import json

BASE_URL = 'http://localhost:3001/api'

req = urllib.request.Request(BASE_URL + '/auth/login', data=json.dumps({'username': 'admin', 'password': 'password'}).encode(), headers={'Content-Type': 'application/json'}, method='POST')
res = urllib.request.urlopen(req)
token = json.loads(res.read())['data']['token']

req2 = urllib.request.Request(BASE_URL + '/clients?limit=25&offset=0', headers={'Authorization': 'Bearer ' + token})
res2 = urllib.request.urlopen(req2)
data = json.loads(res2.read())
print(f"Total: {data.get('total')}, PageSize: {data.get('pageSize')}, DataLength: {len(data.get('data', []))}")

req3 = urllib.request.Request(BASE_URL + '/cases?limit=25&offset=0', headers={'Authorization': 'Bearer ' + token})
res3 = urllib.request.urlopen(req3)
data3 = json.loads(res3.read())
print(f"Cases Total: {data3.get('total')}, DataLength: {len(data3.get('data', []))}")
