"""
Re-analyze a claim with the enhanced fraud detection system
"""
from models.database import db
from services.fraud_detector_xgboost import FraudDetectorXGBoost
from bson import ObjectId

def reanalyze_claim(claim_id):
    """Re-run fraud detection on a specific claim"""
    
    fraud_detector = FraudDetectorXGBoost()
    
    # Find the claim
    claim = db.claims.find_one({'claim_id': claim_id})
    
    if not claim:
        print(f"❌ Claim {claim_id} not found!")
        return
    
    print("\n" + "="*80)
    print(f"RE-ANALYZING CLAIM: {claim_id}")
    print("="*80 + "\n")
    
    print(f"📋 Original Details:")
    print(f"   Status: {claim.get('status')}")
    print(f"   Amount: ₹{claim.get('amount', 0):,}")
    print(f"   Type: {claim.get('claim_type')}")
    print(f"   Description: {claim.get('description', 'N/A')[:100]}")
    
    # Get old analysis
    old_ai_analysis = claim.get('ai_analysis', {})
    old_fraud_score = old_ai_analysis.get('fraud_score', 0)
    old_risk_level = old_ai_analysis.get('risk_level', 'UNKNOWN')
    
    print(f"\n🔴 OLD Fraud Analysis:")
    print(f"   Score: {old_fraud_score}")
    print(f"   Risk: {old_risk_level}")
    print(f"   Model: {old_ai_analysis.get('model_used', 'unknown')}")
    
    # Get user history
    user_history = fraud_detector.get_user_claim_history(claim.get('user_id'))
    
    # Extract data for analysis
    extracted_data = old_ai_analysis.get('extracted_data', {})
    
    print(f"\n📊 Document Analysis:")
    print(f"   Confidence: {extracted_data.get('confidence_score', 0)}%")
    print(f"   Quality: {extracted_data.get('document_quality', 'unknown')}")
    
    red_flags = extracted_data.get('red_flags', [])
    if red_flags:
        print(f"   🚩 Red Flags ({len(red_flags)}):")
        for flag in red_flags:
            print(f"      • {flag}")
    else:
        print(f"   🚩 Red Flags: None detected")
    
    missing = extracted_data.get('missing_information', [])
    if missing:
        print(f"   ⚠️  Missing Info: {', '.join(missing)}")
    
    # RE-CALCULATE with new system
    print(f"\n🔄 Re-calculating with ENHANCED fraud detection...\n")
    
    claim_data = {
        'claim_id': claim.get('claim_id'),
        'user_id': claim.get('user_id'),
        'amount': claim.get('amount', 0),
        'claim_type': claim.get('claim_type'),
        'created_at': claim.get('created_at'),
        'ai_analysis': old_ai_analysis
    }
    
    # Run new fraud detection (with Gemini fallback disabled for speed)
    new_analysis = fraud_detector.calculate_fraud_score(
        claim_data, 
        user_history, 
        extracted_data,
        use_gemini_fallback=False
    )
    
    print(f"🟢 NEW Fraud Analysis:")
    print(f"   Score: {new_analysis.get('fraud_score')}")
    print(f"   Risk: {new_analysis.get('risk_level')}")
    print(f"   Model: {new_analysis.get('model_used')}")
    print(f"   Manual Review: {new_analysis.get('requires_manual_review')}")
    
    new_risk_factors = new_analysis.get('risk_factors', [])
    if new_risk_factors:
        print(f"\n   ⚠️  Risk Factors ({len(new_risk_factors)}):")
        for factor in new_risk_factors:
            print(f"      • {factor}")
    
    print(f"\n   💡 Recommendation: {new_analysis.get('recommendation')}")
    
    # Show comparison
    score_diff = new_analysis.get('fraud_score', 0) - old_fraud_score
    print(f"\n" + "="*80)
    print(f"📊 COMPARISON:")
    print(f"   Score Change: {old_fraud_score} → {new_analysis.get('fraud_score')} ({score_diff:+d} points)")
    print(f"   Risk Change: {old_risk_level} → {new_analysis.get('risk_level')}")
    print("="*80 + "\n")

if __name__ == '__main__':
    import sys
    
    if len(sys.argv) > 1:
        claim_id = sys.argv[1]
    else:
        # Use the first high-risk claim as example
        claim = db.claims.find_one({'ai_analysis.risk_level': 'HIGH'})
        if claim:
            claim_id = claim.get('claim_id')
        else:
            claim = db.claims.find_one()
            claim_id = claim.get('claim_id') if claim else None
    
    if claim_id:
        reanalyze_claim(claim_id)
    else:
        print("❌ No claims found!")
        print("\nUsage: python reanalyze_claim.py <CLAIM_ID>")
