import requests
import json
import time

BASE_URL = "http://127.0.0.1:8000"

def test_auth():
    print("Testing Authentication flow...")
    
    # 1. Signup
    signup_data = {
        "email": f"test_{int(time.time())}@example.com",
        "password": "testpassword123"
    }
    print(f"Signing up with {signup_data['email']}...")
    try:
        response = requests.post(f"{BASE_URL}/api/auth/signup", json=signup_data)
        print(f"Signup Response Status: {response.status_code}")
        if response.status_code != 201:
            print(f"Signup Failed: {response.text}")
            return
        
        signup_result = response.json()
        user_id = signup_result["user_id"]
        token = signup_result["token"]
        print(f"Signup Successful! User ID: {user_id}")
    except Exception as e:
        print(f"Error during signup: {e}")
        return

    # 2. Login
    login_data = {
        "email": signup_data["email"],
        "password": signup_data["password"]
    }
    print("Logging in...")
    try:
        response = requests.post(f"{BASE_URL}/api/auth/login", json=login_data)
        print(f"Login Response Status: {response.status_code}")
        if response.status_code != 200:
            print(f"Login Failed: {response.text}")
            return
        
        login_result = response.json()
        new_token = login_result["token"]
        print("Login Successful!")
    except Exception as e:
        print(f"Error during login: {e}")
        return

    # 3. Get Me
    print("Fetching /me...")
    try:
        headers = {"Authorization": f"Bearer {new_token}"}
        response = requests.get(f"{BASE_URL}/api/auth/me", headers=headers)
        print(f"Get Me Response Status: {response.status_code}")
        if response.status_code != 200:
            print(f"Get Me Failed: {response.text}")
            return
        
        me_result = response.json()
        print(f"Get Me Successful! Email: {me_result['email']}")
    except Exception as e:
        print(f"Error during Get Me: {e}")
        return

    print("\n--- ALL TESTS PASSED ---")

if __name__ == "__main__":
    test_auth()
