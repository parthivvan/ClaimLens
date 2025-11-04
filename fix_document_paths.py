"""
Fix document paths in database - remove 'uploads\' prefix
"""
from models.database import db

print("\n" + "="*80)
print("FIXING DOCUMENT PATHS IN DATABASE")
print("="*80 + "\n")

# Find all claims with documents
claims = list(db.claims.find({'documents': {'$exists': True, '$ne': []}}))

fixed_count = 0

for claim in claims:
    original_docs = claim['documents']
    fixed_docs = []
    
    for doc in original_docs:
        # Remove 'uploads\' or 'uploads/' prefix if exists
        fixed_doc = doc.replace('uploads\\', '').replace('uploads/', '')
        fixed_docs.append(fixed_doc)
    
    # Update if changed
    if fixed_docs != original_docs:
        db.claims.update_one(
            {'_id': claim['_id']},
            {'$set': {'documents': fixed_docs}}
        )
        print(f"✅ Fixed {claim['claim_id']}")
        print(f"   Old: {original_docs[0][:50]}...")
        print(f"   New: {fixed_docs[0][:50]}...")
        fixed_count += 1

print(f"\n{'='*80}")
print(f"✅ Fixed {fixed_count} claims")
print(f"{'='*80}\n")
