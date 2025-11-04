"""
Find claims where the PDF file actually exists on disk
"""
from models.database import db
import os

print("\n" + "="*80)
print("CLAIMS WITH ACTUAL PDF FILES ON DISK")
print("="*80 + "\n")

claims = list(db.claims.find({'documents': {'$exists': True, '$ne': []}}))

found_claims = []

for claim in claims:
    docs = claim.get('documents', [])
    for doc in docs:
        file_path = f"uploads/{doc}"
        if os.path.exists(file_path):
            size = os.path.getsize(file_path)
            found_claims.append({
                'claim_id': claim['claim_id'],
                'status': claim['status'],
                'amount': claim.get('amount', 0),
                'doc': doc,
                'size': size
            })
            break

print(f"Found {len(found_claims)} claims with actual files:\n")

for claim in found_claims[:10]:
    print(f"Claim ID: {claim['claim_id']}")
    print(f"  Status: {claim['status']}")
    print(f"  Amount: ₹{claim['amount']:,}")
    print(f"  File: {claim['doc']}")
    print(f"  Size: {claim['size']:,} bytes")
    print("-" * 80)
