from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

print("1. Testing POST /token (Login)")
response = client.post(
    "/token",
    data={"username": "farmer@demo.com", "password": "password123"}
)
print("Status Code:", response.status_code)
print("Response:", response.json())

print("\n2. Testing POST /signup (Signup)")
response = client.post(
    "/signup",
    json={
        "email": "testfarmer@demo.com",
        "password": "testpassword",
        "full_name": "Test Farmer",
        "role": "farmer"
    }
)
print("Signup Status:", response.status_code)
try:
    print("Signup Response:", response.json())
except:
    print("Signup Response ERROR:", response.text)
