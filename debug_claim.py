"""
Debug: Check claim fraud scores in database
"""
from models.database import db
import json

# Get a few claims
claims = list(db.claims.find().limit(3))

print("\n" + "="*80)
print("CHECKING FRAUD SCORES IN DATABASE")
print("="*80 + "\n")

for claim in claims:
    print(f"Claim ID: {claim.get('claim_id')}")
    print(f"Status: {claim.get('status')}")
    print(f"Amount: ₹{claim.get('amount', 0):,}")
    
    ai_analysis = claim.get('ai_analysis', {})
    print(f"\nai_analysis structure:")
    print(json.dumps({
        'fraud_score': ai_analysis.get('fraud_score'),
        'risk_level': ai_analysis.get('risk_level'),
        'risk_factors': ai_analysis.get('risk_factors', [])[:2],
        'model_used': ai_analysis.get('model_used'),
        'processed': ai_analysis.get('processed')
    }, indent=2))
    
    print("\n" + "-"*80 + "\n")
