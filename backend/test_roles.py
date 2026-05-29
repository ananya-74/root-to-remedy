import os, sys
os.chdir('d:/root_to_remidy/backend')

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app, raise_server_exceptions=False)

payloads = [
    {'email': 'lab1@test.com', 'password': 'pass123', 'full_name': 'Lab User', 'role': 'laboratory'},
    {'email': 'mfr1@test.com', 'password': 'pass123', 'full_name': 'Manufacturer', 'role': 'manufacturer'},
    {'email': 'dist1@test.com', 'password': 'pass123', 'full_name': 'Distributor', 'role': 'distributor'},
    {'email': 'admin1@test.com', 'password': 'pass123', 'full_name': 'Admin', 'role': 'admin'},
]

for payload in payloads:
    r = client.post('/signup', json=payload)
    print(f"{payload['role']}: status={r.status_code} -> {r.text[:120]}")

# Now test login for all created users
print("\n=== LOGIN TESTS ===")
from urllib.parse import urlencode

for payload in payloads:
    data = {'username': payload['email'], 'password': payload['password']}
    r = client.post('/token', data=data, headers={'Content-Type': 'application/x-www-form-urlencoded'})
    print(f"{payload['role']}: login status={r.status_code} -> {r.text[:120]}")
