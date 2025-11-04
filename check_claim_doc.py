"""
Check what document CLM273242 has
"""
from models.database import db

claim = db.claims.find_one({'claim_id': 'CLM273242'})

if claim:
    print(f"\nClaim ID: {claim['claim_id']}")
    print(f"Status: {claim['status']}")
    print(f"Amount: ₹{claim.get('amount', 0):,}")
    print(f"\nDocuments:")
    for doc in claim.get('documents', []):
        print(f"  - {doc}")
        
    # Check if file exists
    import os
    for doc in claim.get('documents', []):
        file_path = f"uploads/{doc}"
        exists = os.path.exists(file_path)
        print(f"\nFile exists: {exists}")
        print(f"Path: {file_path}")
        if exists:
            size = os.path.getsize(file_path)
            print(f"Size: {size} bytes")
