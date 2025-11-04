from models.database import db
from datetime import datetime

# Get total count
total = db.claims.count_documents({})
print(f"Total claims in DB: {total}\n")

# Get recent 10 claims sorted by created_at
claims = list(db.claims.find({}).sort('created_at', -1).limit(10))

print("Recent 10 claims (sorted by created_at DESC):")
print("=" * 80)
for i, claim in enumerate(claims, 1):
    print(f"{i}. Claim ID: {claim.get('claim_id', 'N/A')}")
    print(f"   Type: {claim.get('claim_type', 'N/A')}")
    print(f"   Status: {claim.get('status', 'N/A')}")
    print(f"   Amount: ${claim.get('amount', 0):,.2f}")
    print(f"   User ID: {claim.get('user_id', 'N/A')[:20]}...")
    print(f"   Created: {claim.get('created_at', 'N/A')}")
    if claim.get('ai_analysis'):
        print(f"   Fraud Score: {claim.get('ai_analysis', {}).get('fraud_score', 'N/A')}")
        print(f"   Risk Level: {claim.get('ai_analysis', {}).get('risk_level', 'N/A')}")
    print()

# Check status distribution
print("\nStatus Distribution:")
print("=" * 80)
pending = db.claims.count_documents({'status': 'pending'})
approved = db.claims.count_documents({'status': 'approved'})
rejected = db.claims.count_documents({'status': 'rejected'})
under_review = db.claims.count_documents({'status': 'under_review'})

print(f"Pending: {pending}")
print(f"Approved: {approved}")
print(f"Rejected: {rejected}")
print(f"Under Review: {under_review}")

# Check if created_at exists for all claims
claims_without_created_at = db.claims.count_documents({'created_at': {'$exists': False}})
print(f"\nClaims without created_at: {claims_without_created_at}")
