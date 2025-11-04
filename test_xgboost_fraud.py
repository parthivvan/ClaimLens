"""
Quick Test Script for XGBoost Fraud Detector
"""

from services.fraud_detector_xgboost import fraud_detector
from datetime import datetime

def test_fraud_detector():
    print("=" * 60)
    print("🧪 Testing XGBoost Fraud Detector")
    print("=" * 60)
    
    # Check if XGBoost model is loaded
    if fraud_detector.use_ml:
        print("✅ XGBoost model LOADED")
        print(f"   Features: {len(fraud_detector.feature_names)} features")
    else:
        print("⚠️  XGBoost model NOT FOUND - using rule-based detection")
        print("   Run 'python train_xgboost_model.py' to train a model")
    
    print("\n" + "-" * 60)
    print("Testing with sample claims...")
    print("-" * 60)
    
    # Test 1: High-risk claim
    print("\n📋 Test 1: High-Risk Claim")
    high_risk_claim = {
        'user_id': 'test_user_1',
        'amount': 500000,  # ₹5L
        'claim_type': 'health',
        'created_at': datetime.utcnow().replace(hour=23),  # Night time
        'documents': ['doc1.pdf']
    }
    
    high_risk_extracted = {
        'confidence_score': 45,  # Low confidence
        'red_flags': ['Blurry image', 'Missing signatures'],
        'missing_information': ['Date of service']
    }
    
    result1 = fraud_detector.calculate_fraud_score(
        high_risk_claim,
        [],
        high_risk_extracted
    )
    
    print(f"   Fraud Score: {result1['fraud_score']}/100")
    print(f"   Risk Level: {result1['risk_level']}")
    print(f"   Model Used: {result1.get('model_used', 'N/A')}")
    print(f"   Recommendation: {result1['recommendation']}")
    print(f"   Risk Factors: {', '.join(result1['risk_factors'][:3])}")
    
    # Test 2: Low-risk claim
    print("\n📋 Test 2: Low-Risk Claim")
    low_risk_claim = {
        'user_id': 'test_user_2',
        'amount': 25000,  # ₹25K
        'claim_type': 'health',
        'created_at': datetime.utcnow().replace(hour=14),  # Afternoon
        'documents': ['doc1.pdf', 'doc2.pdf', 'doc3.pdf']
    }
    
    low_risk_extracted = {
        'confidence_score': 95,
        'red_flags': [],
        'missing_information': []
    }
    
    result2 = fraud_detector.calculate_fraud_score(
        low_risk_claim,
        [],
        low_risk_extracted
    )
    
    print(f"   Fraud Score: {result2['fraud_score']}/100")
    print(f"   Risk Level: {result2['risk_level']}")
    print(f"   Model Used: {result2.get('model_used', 'N/A')}")
    print(f"   Recommendation: {result2['recommendation']}")
    if result2['risk_factors']:
        print(f"   Risk Factors: {', '.join(result2['risk_factors'])}")
    else:
        print(f"   Risk Factors: None")
    
    # Test 3: Medium-risk with history
    print("\n📋 Test 3: Medium-Risk with History")
    medium_risk_claim = {
        'user_id': 'test_user_3',
        'amount': 150000,  # ₹1.5L
        'claim_type': 'motor',
        'created_at': datetime.utcnow().replace(hour=10),
        'documents': ['doc1.pdf']
    }
    
    # Simulate user with previous rejected claim
    user_history = [
        {'status': 'rejected', 'amount': 100000},
        {'status': 'approved', 'amount': 50000}
    ]
    
    medium_risk_extracted = {
        'confidence_score': 75,
        'red_flags': ['Inconsistent dates'],
        'missing_information': []
    }
    
    result3 = fraud_detector.calculate_fraud_score(
        medium_risk_claim,
        user_history,
        medium_risk_extracted
    )
    
    print(f"   Fraud Score: {result3['fraud_score']}/100")
    print(f"   Risk Level: {result3['risk_level']}")
    print(f"   Model Used: {result3.get('model_used', 'N/A')}")
    print(f"   Recommendation: {result3['recommendation']}")
    print(f"   Risk Factors: {', '.join(result3['risk_factors'][:3])}")
    
    print("\n" + "=" * 60)
    print("✅ Testing complete!")
    print("=" * 60)
    
    return {
        'high_risk': result1,
        'low_risk': result2,
        'medium_risk': result3
    }

if __name__ == "__main__":
    results = test_fraud_detector()
