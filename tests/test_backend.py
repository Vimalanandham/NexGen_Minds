import requests

try:
    # Test the backend API
    response = requests.get('http://127.0.0.1:8000/simulation/buses/live')
    print(f"✅ Status: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"❌ Error: {e}")
