"""
Create a test claim that will definitely trigger HIGH fraud score
This bypasses ML and uses pure rule-based detection
"""
from models.database import db
from models.claim import Claim
from services.fraud_detector_xgboost import FraudDetectorXGBoost

def create_extreme_fraud_claim():
    fraud_detector = FraudDetectorXGBoost()
    
    print("\n" + "="*80)
    print("CREATING EXTREME FRAUD TEST CLAIM")
    print("="*80 + "\n")
    
    # Get a customer with history
    customer = db.users.find_one({'role': 'customer'})
    user_id = str(customer['_id'])
    
    # Create claim with EXTREME fraud indicators
    claim_data = Claim.create(
        user_id=user_id,
        policy_number='POL000000',
        claim_type='Health',
        description='URGENT EMERGENCY! Need money immediately for critical surgery!'
    )
    
    # EXTREME amount
    claim_data['amount'] = 9900000  # ₹99 lakhs - very high
    claim_data['documents'] = ['extreme_fraud_document.jpg']
    
    # Extreme red flags
    extracted_data = {
        'document_type': 'hospital_bill',
        'policy_number': 'POL000000',
        'claim_amount': 9900000,
        'date_of_service': '2025-11-03',
        'provider_name': 'ABC Hospital',
        'patient_name': 'Test',
        'diagnosis': 'Surgery',
        'items': ['Surgery'],
        'total_amount': 9900000,
        'currency': 'INR',
        'red_flags': [
            'Severe tampering detected',
            'Forged signatures visible',
            'Photoshopped amounts',
            'Missing all official stamps',
            'Generic hospital name',
            'Impossible date',
            'Duplicate document pattern',
            'No medical evidence',
            'Fake letterhead',
            'Inconsistent fonts throughout'
        ],
        'missing_information': [
            'Hospital registration',
            'Doctor license',
            'Official stamp',
            'Medical records',
            'Patient ID'
        ],
        'document_quality': 'damaged',
        'confidence_score': 15
    }
    
    # Extreme tampering
    tampering_check = {
        'tampering_detected': True,
        'confidence': 0.95,
        'suspicious_areas': [
            'Amount digitally altered',
            'Signature is fake',
            'Date manipulated',
            'Hospital stamp is photocopy'
        ],
        'authenticity_score': 10
    }
    
    # Extreme inconsistency
    narrative_validation = {
        'consistency_score': 5,
        'inconsistencies': [
            'Story completely contradicts medical evidence',
            'Amount is unrealistic',
            'Timeline is impossible',
            'Medical procedure doesn\'t match diagnosis'
        ],
        'verification_status': 'inconsistent',
        'concerns': ['Multiple fraud indicators detected']
    }
    
    claim_data['ai_analysis'] = {
        'extracted_data': extracted_data,
        'tampering_check': tampering_check,
        'narrative_validation': narrative_validation,
        'processed': True
    }
    
    # Get history
    user_history = fraud_detector.get_user_claim_history(user_id)
    
    # Force rule-based calculation (ML might still give low score)
    fraud_analysis = fraud_detector._calculate_rule_based_score(
        claim_data,
        user_history,
        extracted_data
    )
    
    claim_data['ai_analysis'].update({
        'fraud_score': fraud_analysis['fraud_score'],
        'risk_level': fraud_analysis['risk_level'],
        'risk_factors': fraud_analysis['risk_factors'],
        'recommendation': fraud_analysis['recommendation'],
        'requires_manual_review': fraud_analysis['requires_manual_review'],
        'model_used': 'rule-based'
    })
    
    claim_data['status'] = 'under_review'
    
    # Insert
    db.claims.insert_one(claim_data)
    
    print(f"✅ Created EXTREME fraud claim: {claim_data['claim_id']}")
    print(f"\n📊 Fraud Analysis:")
    print(f"   Score: {fraud_analysis['fraud_score']}/100 🚨")
    print(f"   Risk Level: {fraud_analysis['risk_level']}")
    print(f"   Status: {claim_data['status']}")
    print(f"\n⚠️  Risk Factors ({len(fraud_analysis['risk_factors'])}):")
    for factor in fraud_analysis['risk_factors']:
        print(f"   • {factor}")
    
    print(f"\n💡 Recommendation: {fraud_analysis['recommendation']}")
    
    print("\n" + "="*80)
    print("✅ EXTREME FRAUD CLAIM CREATED!")
    print("="*80)
    print(f"\nView at: http://localhost:5173")
    print(f"Login: {customer['email']}")
    print(f"Claim ID: {claim_data['claim_id']}")
    print(f"\nThis claim has a fraud score of {fraud_analysis['fraud_score']}!")
    print("\n")

if __name__ == '__main__':
    create_extreme_fraud_claim()
