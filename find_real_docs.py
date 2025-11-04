"""
Find claims with real uploaded documents
"""
from models.database import db

print("\n" + "="*80)
print("CLAIMS WITH REAL DOCUMENTS")
print("="*80 + "\n")

# Find claims with actual documents
claims = list(db.claims.find({'documents': {'$exists': True, '$ne': []}}).limit(10))

for claim in claims:
    print(f"Claim ID: {claim['claim_id']}")
    print(f"Status: {claim['status']}")
    print(f"User: {claim.get('user_id')[:12]}...")
    print(f"Documents ({len(claim['documents'])}):")
    for doc in claim['documents']:
        print(f"  - {doc}")
    print("-" * 80)
