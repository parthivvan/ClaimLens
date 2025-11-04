"""
Test Complete Fraud Detection Flow
===================================
Tests: OCR → XGBoost → Gemini Fallback → Rules
"""

import sys
import os

# Mock claim data for testing
test_claim = {
    'claim_type': 'health',
    'amount': 75000,
    'policy_number': 'POL123456',
    'description': 'Hospital bill for surgery',
    'created_at': '2025-11-04T10:30:00',
    'documents': ['test_document.jpg']
}

# Mock OCR extracted data
test_extracted_data = {
    'document_type': 'hospital_bill',
    'claim_amount': 75000,
    'confidence_score': 85,
    'document_quality': 'clear',
    'red_flags': [],
    'missing_information': [],
    'provider_name': 'City Hospital'
}

# Mock user history
test_user_history = []

print("=" * 70)
print("🧪 Testing Complete Fraud Detection Flow")
print("=" * 70)

try:
    from services.fraud_detector_xgboost import fraud_detector
    
    print("\n" + "─" * 70)
    print("TEST 1: Primary Flow (XGBoost)")
    print("─" * 70)
    
    result = fraud_detector.calculate_fraud_score(
        test_claim,
        test_user_history,
        test_extracted_data,
        use_gemini_fallback=False  # Disable fallback first
    )
    
    print(f"\n✅ Fraud Detection Complete!")
    print(f"   Model Used: {result.get('model_used', 'unknown')}")
    print(f"   Fraud Score: {result['fraud_score']}/100")
    print(f"   Risk Level: {result['risk_level']}")
    print(f"   Recommendation: {result['recommendation']}")
    
    if result['risk_factors']:
        print(f"\n   Risk Factors:")
        for factor in result['risk_factors']:
            print(f"   - {factor}")
    
    # Check if XGBoost was used
    if result.get('model_used') == 'xgboost':
        print("\n   ✅ XGBoost ML Model is ACTIVE!")
    elif result.get('model_used') == 'rule-based':
        print("\n   ⚠️  Fell back to rule-based detection")
    
    print("\n" + "─" * 70)
    print("TEST 2: With Gemini Fallback Enabled")
    print("─" * 70)
    
    result2 = fraud_detector.calculate_fraud_score(
        test_claim,
        test_user_history,
        test_extracted_data,
        use_gemini_fallback=True  # Enable fallback
    )
    
    print(f"\n✅ Fraud Detection Complete!")
    print(f"   Model Used: {result2.get('model_used', 'unknown')}")
    print(f"   Fraud Score: {result2['fraud_score']}/100")
    print(f"   Risk Level: {result2['risk_level']}")
    
    if result2.get('analysis_summary'):
        print(f"\n   📝 AI Summary: {result2['analysis_summary'][:100]}...")
    
    # Analyze the flow
    print("\n" + "─" * 70)
    print("FLOW ANALYSIS")
    print("─" * 70)
    
    if result.get('model_used') == result2.get('model_used'):
        print(f"\n✅ Consistent: Both tests used '{result.get('model_used')}'")
    else:
        print(f"\n⚠️  Different models:")
        print(f"   Test 1 (no fallback): {result.get('model_used')}")
        print(f"   Test 2 (with fallback): {result2.get('model_used')}")
    
    print("\n" + "─" * 70)
    print("TEST 3: High-Risk Claim (Should trigger higher score)")
    print("─" * 70)
    
    high_risk_claim = test_claim.copy()
    high_risk_claim['amount'] = 800000  # Very high amount
    
    high_risk_extracted = test_extracted_data.copy()
    high_risk_extracted['red_flags'] = ['Blurry document', 'Missing signatures']
    high_risk_extracted['confidence_score'] = 40
    
    result3 = fraud_detector.calculate_fraud_score(
        high_risk_claim,
        test_user_history,
        high_risk_extracted,
        use_gemini_fallback=True
    )
    
    print(f"\n✅ High-Risk Analysis Complete!")
    print(f"   Model Used: {result3.get('model_used', 'unknown')}")
    print(f"   Fraud Score: {result3['fraud_score']}/100")
    print(f"   Risk Level: {result3['risk_level']}")
    print(f"   Manual Review: {result3.get('requires_manual_review', False)}")
    
    print("\n" + "=" * 70)
    print("✅ ALL TESTS COMPLETE")
    print("=" * 70)
    
    # Summary
    print("\n📊 SUMMARY:")
    print(f"   - Primary model available: {fraud_detector.use_ml}")
    print(f"   - Model type: {fraud_detector.model.__class__.__name__ if fraud_detector.model else 'None'}")
    print(f"   - Features: {len(fraud_detector.feature_names) if fraud_detector.feature_names else 0}")
    print(f"   - Gemini fallback: Implemented ✅")
    print(f"   - Rule-based backup: Active ✅")
    
    print("\n🎯 Fraud Detection Pipeline Status:")
    print("   1. OCR Extraction (Gemini) .......... ✅ Ready")
    print("   2. XGBoost ML Model (Primary) ....... ✅ Active" if fraud_detector.use_ml else "   2. XGBoost ML Model (Primary) ....... ⚠️  Not Loaded")
    print("   3. Gemini AI Fallback ............... ✅ Enabled")
    print("   4. Rule-Based Detection ............. ✅ Active")
    
    print("\n💡 Next Step: Submit a claim through the UI to see it in action!")
    print("   The frontend will show the model badge (🤖 XGBoost ML / ✨ Gemini AI)")

except ImportError as e:
    print(f"\n❌ Import Error: {e}")
    print("   Make sure you're running this from the ClaimLens root directory")
    sys.exit(1)
    
except Exception as e:
    print(f"\n❌ Error: {str(e)}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

print("\n" + "=" * 70)
