"""
Test fraud detection on existing claims
"""
from models.database import db
from services.fraud_detector_xgboost import FraudDetectorXGBoost

def test_fraud_detection():
    fraud_detector = FraudDetectorXGBoost()
    
    # Get a few claims
    claims = list(db.claims.find().limit(5))
    
    print("\n" + "="*80)
    print("TESTING FRAUD DETECTION ON EXISTING CLAIMS")
    print("="*80 + "\n")
    
    for claim in claims:
        print(f"📋 Claim ID: {claim.get('claim_id')}")
        print(f"   Status: {claim.get('status')}")
        print(f"   Amount: ₹{claim.get('amount', 0):,}")
        print(f"   Type: {claim.get('claim_type')}")
        
        # Get AI analysis
        ai_analysis = claim.get('ai_analysis', {})
        
        print(f"\n   🤖 Current AI Analysis:")
        print(f"      Fraud Score: {ai_analysis.get('fraud_score', 0)}")
        print(f"      Risk Level: {ai_analysis.get('risk_level', 'UNKNOWN')}")
        print(f"      Model Used: {ai_analysis.get('model_used', 'unknown')}")
        
        # Show risk factors
        risk_factors = ai_analysis.get('risk_factors', [])
        if risk_factors:
            print(f"\n   ⚠️  Risk Factors ({len(risk_factors)}):")
            for factor in risk_factors[:5]:
                print(f"      • {factor}")
        
        # Show red flags from OCR
        extracted = ai_analysis.get('extracted_data', {})
        red_flags = extracted.get('red_flags', [])
        if red_flags:
            print(f"\n   🚩 Red Flags from OCR ({len(red_flags)}):")
            for flag in red_flags[:5]:
                print(f"      • {flag}")
        
        # Show tampering check
        tampering = ai_analysis.get('tampering_check', {})
        if tampering:
            print(f"\n   🔍 Tampering Check:")
            print(f"      Detected: {tampering.get('tampering_detected', False)}")
            print(f"      Authenticity: {tampering.get('authenticity_score', 100)}%")
        
        # Show narrative validation
        narrative = ai_analysis.get('narrative_validation', {})
        if narrative:
            print(f"\n   📝 Narrative Validation:")
            print(f"      Consistency: {narrative.get('consistency_score', 100)}%")
            print(f"      Status: {narrative.get('verification_status', 'unknown')}")
        
        print("\n" + "-"*80 + "\n")
    
    print("\n✅ Test complete!\n")

if __name__ == '__main__':
    test_fraud_detection()
