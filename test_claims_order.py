"""
Test script to verify claims are returned in correct order
"""
from models.database import db

print("=" * 80)
print("TESTING CLAIMS ORDER FROM BACKEND")
print("=" * 80)

# Simulate what the backend returns
claims = list(db.claims.find({}).sort('created_at', -1).limit(10))

print(f"\nTotal claims: {db.claims.count_documents({})}")
print(f"\nFirst 10 claims (sorted by created_at DESC):\n")

for i, claim in enumerate(claims, 1):
    print(f"{i}. Claim ID: {claim.get('claim_id')}")
    print(f"   Type: {claim.get('claim_type')}")
    print(f"   Status: {claim.get('status')}")
    print(f"   Amount: ${claim.get('amount', 0):,.2f}")
    print(f"   Created: {claim.get('created_at')}")
    
    # Check fraud score location
    if claim.get('ai_analysis'):
        fraud_score = claim['ai_analysis'].get('fraud_score')
        risk_level = claim['ai_analysis'].get('risk_level')
        print(f"   Fraud Score (ai_analysis): {fraud_score}")
        print(f"   Risk Level (ai_analysis): {risk_level}")
    elif claim.get('fraud_score'):
        print(f"   Fraud Score (root): {claim.get('fraud_score')}")
    else:
        print(f"   Fraud Score: NOT FOUND")
    print()

print("\n" + "=" * 80)
print("VERIFICATION")
print("=" * 80)

# Verify sorting
dates = [claim.get('created_at') for claim in claims if claim.get('created_at')]
is_sorted = all(dates[i] >= dates[i+1] for i in range(len(dates)-1))
print(f"✓ Claims are sorted DESC: {is_sorted}")

# Check fraud score fields
with_ai_analysis = sum(1 for c in claims if c.get('ai_analysis', {}).get('fraud_score') is not None)
with_root_fraud = sum(1 for c in claims if c.get('fraud_score') is not None and not c.get('ai_analysis'))
print(f"✓ Claims with ai_analysis.fraud_score: {with_ai_analysis}/10")
print(f"✓ Claims with root fraud_score: {with_root_fraud}/10")
