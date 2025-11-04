"""
Test analytics endpoint to verify correct numbers
"""
from models.database import db
from datetime import datetime, timedelta

print("=" * 80)
print("TESTING ANALYTICS CALCULATIONS")
print("=" * 80)

# Get all claims
all_claims = list(db.claims.find({}))

# Basic counts
total_claims = len(all_claims)
pending_claims_count = sum(1 for c in all_claims if c.get('status') == 'pending')
approved_claims_count = sum(1 for c in all_claims if c.get('status') == 'approved')
rejected_claims_count = sum(1 for c in all_claims if c.get('status') == 'rejected')
under_review_claims_count = sum(1 for c in all_claims if c.get('status') == 'under_review')

# High risk claims (fraud score > 70)
high_risk_claims = sum(1 for c in all_claims 
                      if c.get('ai_analysis', {}).get('fraud_score', 0) > 70)

# Average fraud score
fraud_scores = [c.get('ai_analysis', {}).get('fraud_score', 0) 
               for c in all_claims 
               if c.get('ai_analysis', {}).get('fraud_score') is not None]
average_fraud_score = round(sum(fraud_scores) / len(fraud_scores), 2) if fraud_scores else 0

# Total users
total_users = db.users.count_documents({})

# Claims by type
health_claims = sum(1 for c in all_claims if c.get('claim_type') == 'Health')
motor_claims = sum(1 for c in all_claims if c.get('claim_type') == 'Motor')
property_claims = sum(1 for c in all_claims if c.get('claim_type') == 'Property')

print("\n📊 DASHBOARD CARD VALUES:")
print("-" * 80)
print(f"Total Claims: {total_claims}")
print(f"Pending Review: {pending_claims_count}")
print(f"Approved Claims: {approved_claims_count}")
print(f"Rejected Claims: {rejected_claims_count}")
print(f"Under Review: {under_review_claims_count}")
print(f"High Risk Claims (score > 70): {high_risk_claims}")
print(f"Total Users: {total_users}")
print(f"Average Fraud Score: {average_fraud_score}")

print("\n📈 BREAKDOWN:")
print("-" * 80)
print(f"Health Claims: {health_claims}")
print(f"Motor Claims: {motor_claims}")
print(f"Property Claims: {property_claims}")

print("\n✅ EXPECTED DASHBOARD VALUES:")
print("-" * 80)
print(f"Total Claims: {total_claims}")
print(f"Pending Review: {pending_claims_count}")
print(f"High Risk Claims: {high_risk_claims}")
print(f"Total Users: {total_users}")
print(f"Approved: {approved_claims_count}")
print(f"Rejected: {rejected_claims_count}")
print(f"Avg Fraud Score: {average_fraud_score}")

# Calculate percentages
if total_claims > 0:
    print(f"\n📊 PERCENTAGES:")
    print("-" * 80)
    print(f"Approved: {approved_claims_count}/{total_claims} = {(approved_claims_count/total_claims*100):.1f}%")
    print(f"Rejected: {rejected_claims_count}/{total_claims} = {(rejected_claims_count/total_claims*100):.1f}%")
    print(f"Pending: {pending_claims_count}/{total_claims} = {(pending_claims_count/total_claims*100):.1f}%")
