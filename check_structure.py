"""
Check all fraud score locations in claims
"""
from models.database import db
import json

claim = db.claims.find_one({'claim_id': 'CLM982663'})

print("\n" + "="*80)
print("FULL CLAIM STRUCTURE FOR CLM982663")
print("="*80 + "\n")

# Check top-level fraud_score
print(f"Top-level fraud_score: {claim.get('fraud_score')}")
print(f"Top-level risk_level: {claim.get('risk_level')}")

# Check ai_analysis
ai_analysis = claim.get('ai_analysis', {})
print(f"\nai_analysis.fraud_score: {ai_analysis.get('fraud_score')}")
print(f"ai_analysis.risk_level: {ai_analysis.get('risk_level')}")
print(f"ai_analysis.processed: {ai_analysis.get('processed')}")

# Print all keys
print(f"\nTop-level keys in claim:")
print(json.dumps(list(claim.keys()), indent=2))

print(f"\nKeys in ai_analysis:")
print(json.dumps(list(ai_analysis.keys()), indent=2))
