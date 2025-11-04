"""
Test API endpoint directly
"""
import requests
import json

# First, get a token (login)
print("\n" + "="*80)
print("TESTING API FRAUD SCORE RESPONSE")
print("="*80 + "\n")

# Use your admin/customer credentials
login_data = {
    "email": "admin@claimlens.com",  # Change if needed
    "password": "admin123"
}

print("1. Logging in...")
response = requests.post('http://localhost:5000/api/auth/login', json=login_data)

if response.status_code == 200:
    token = response.json()['token']
    print("✅ Login successful!\n")
    
    # Get claims list
    print("2. Fetching claims...")
    headers = {'Authorization': f'Bearer {token}'}
    claims_response = requests.get('http://localhost:5000/api/claims', headers=headers)
    
    if claims_response.status_code == 200:
        claims = claims_response.json()
        print(f"✅ Found {len(claims)} claims\n")
        
        if claims:
            # Check first claim
            claim = claims[0]
            print(f"3. Checking claim: {claim.get('claim_id')}")
            print(f"   Amount: ₹{claim.get('amount', 0):,}")
            print(f"   Status: {claim.get('status')}")
            
            # Check ai_analysis
            ai_analysis = claim.get('ai_analysis', {})
            print(f"\n   ai_analysis object:")
            print(f"   - fraud_score: {ai_analysis.get('fraud_score')}")
            print(f"   - risk_level: {ai_analysis.get('risk_level')}")
            print(f"   - model_used: {ai_analysis.get('model_used')}")
            print(f"   - risk_factors: {len(ai_analysis.get('risk_factors', []))} factors")
            
            if ai_analysis.get('fraud_score') == 0 or ai_analysis.get('fraud_score') is None:
                print("\n   ❌ PROBLEM: fraud_score is 0 or None!")
            else:
                print(f"\n   ✅ fraud_score exists: {ai_analysis.get('fraud_score')}")
        else:
            print("   No claims found in response")
    else:
        print(f"❌ Failed to fetch claims: {claims_response.status_code}")
        print(claims_response.text)
else:
    print(f"❌ Login failed: {response.status_code}")
    print(response.text)

print("\n" + "="*80 + "\n")
