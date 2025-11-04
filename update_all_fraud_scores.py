"""
Update all existing claims with fraud scores using the new enhanced detection
"""
from models.database import db
from services.fraud_detector_xgboost import FraudDetectorXGBoost

def update_all_claims():
    fraud_detector = FraudDetectorXGBoost()
    
    # Get all claims
    claims = list(db.claims.find())
    
    print("\n" + "="*80)
    print(f"UPDATING {len(claims)} CLAIMS WITH ENHANCED FRAUD DETECTION")
    print("="*80 + "\n")
    
    updated_count = 0
    
    for claim in claims:
        claim_id = claim.get('claim_id')
        print(f"Processing {claim_id}...", end=" ")
        
        try:
            # Get user history
            user_history = fraud_detector.get_user_claim_history(claim.get('user_id'))
            
            # Get extracted data
            ai_analysis = claim.get('ai_analysis', {})
            extracted_data = ai_analysis.get('extracted_data', {})
            
            # Prepare claim data for analysis
            claim_data = {
                'claim_id': claim.get('claim_id'),
                'user_id': claim.get('user_id'),
                'amount': claim.get('amount', 0),
                'claim_type': claim.get('claim_type'),
                'created_at': claim.get('created_at'),
                'ai_analysis': ai_analysis
            }
            
            # Re-calculate fraud score with new system
            new_analysis = fraud_detector.calculate_fraud_score(
                claim_data,
                user_history,
                extracted_data,
                use_gemini_fallback=False  # Don't use Gemini to save time
            )
            
            # Update the claim in database
            db.claims.update_one(
                {'_id': claim['_id']},
                {'$set': {
                    'ai_analysis.fraud_score': new_analysis['fraud_score'],
                    'ai_analysis.risk_level': new_analysis['risk_level'],
                    'ai_analysis.risk_factors': new_analysis['risk_factors'],
                    'ai_analysis.recommendation': new_analysis['recommendation'],
                    'ai_analysis.requires_manual_review': new_analysis['requires_manual_review'],
                    'ai_analysis.model_used': new_analysis.get('model_used', 'rule-based')
                }}
            )
            
            print(f"✅ Score: {new_analysis['fraud_score']} ({new_analysis['risk_level']})")
            updated_count += 1
            
        except Exception as e:
            print(f"❌ Error: {e}")
    
    print("\n" + "="*80)
    print(f"✅ COMPLETE! Updated {updated_count}/{len(claims)} claims")
    print("="*80 + "\n")
    print("Now refresh your browser to see the updated scores!")
    print("\n")

if __name__ == '__main__':
    update_all_claims()
