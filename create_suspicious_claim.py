"""
Create a test claim with high fraud indicators
This will trigger the enhanced fraud detection system
"""
from models.database import db
from models.claim import Claim
from services.fraud_detector_xgboost import FraudDetectorXGBoost
from datetime import datetime
import random

def create_high_fraud_claim():
    fraud_detector = FraudDetectorXGBoost()
    
    print("\n" + "="*80)
    print("CREATING TEST CLAIM WITH HIGH FRAUD INDICATORS")
    print("="*80 + "\n")
    
    # Get a customer user
    customer = db.users.find_one({'role': 'customer'})
    if not customer:
        print("❌ No customer found!")
        return
    
    user_id = str(customer['_id'])
    
    # Create claim with SUSPICIOUS characteristics
    claim_data = Claim.create(
        user_id=user_id,
        policy_number='POL999999',  # Suspicious pattern
        claim_type='Health',
        description='Emergency surgery - URGENT! Need immediate payment of exact amount.'  # Suspicious language
    )
    
    # Set suspiciously round amount
    claim_data['amount'] = 500000  # Exactly ₹5,00,000 (very round number)
    claim_data['documents'] = ['test_suspicious_document.jpg']
    
    # Simulate AI extraction with RED FLAGS
    extracted_data = {
        'document_type': 'hospital_bill',
        'policy_number': 'POL999999',
        'claim_amount': 500000,
        'date_of_service': '2025-11-03',
        'provider_name': 'Generic Hospital',  # Generic name
        'patient_name': 'Test Patient',
        'diagnosis': 'Emergency condition',
        'items': ['Surgery', 'Medicine', 'Room charges'],
        'total_amount': 500000,
        'currency': 'INR',
        'red_flags': [
            '⚠️ Document appears to be altered - inconsistent fonts detected',
            '⚠️ Missing official hospital stamp and registration number',
            '⚠️ Handwritten amount on printed bill',
            '⚠️ Generic hospital name without proper identification',
            '⚠️ Poor document quality - appears to be photocopied multiple times',
            '⚠️ Date format inconsistent with standard medical bills',
            '⚠️ No doctor signature or medical council registration visible'
        ],
        'missing_information': [
            'Hospital registration number',
            'Doctor\'s medical license number',
            'Official stamp',
            'Patient medical record number'
        ],
        'document_quality': 'blurry',
        'confidence_score': 35  # LOW confidence
    }
    
    # Simulate tampering detection
    tampering_check = {
        'tampering_detected': True,
        'confidence': 0.78,  # 78% confidence of tampering
        'suspicious_areas': [
            'Amount field shows signs of digital manipulation',
            'Signature appears to be copied and pasted',
            'Date stamp has irregular pixelation'
        ],
        'authenticity_score': 45  # Low authenticity
    }
    
    # Simulate narrative inconsistency
    narrative_validation = {
        'consistency_score': 35,  # Low consistency
        'inconsistencies': [
            'Claimed "emergency surgery" but document shows routine procedure',
            'Amount claimed doesn\'t match itemized breakdown',
            'Date in narrative doesn\'t match document date'
        ],
        'verification_status': 'inconsistent',
        'concerns': [
            'Story elements don\'t align with medical evidence',
            'Urgency language suggests pressure tactics'
        ]
    }
    
    # Set AI analysis with all the red flags
    claim_data['ai_analysis'] = {
        'extracted_data': extracted_data,
        'tampering_check': tampering_check,
        'narrative_validation': narrative_validation,
        'processed': True
    }
    
    # Get user history
    user_history = fraud_detector.get_user_claim_history(user_id)
    
    # Calculate fraud score with ENHANCED detection
    fraud_analysis = fraud_detector.calculate_fraud_score(
        claim_data,
        user_history,
        extracted_data,
        use_gemini_fallback=False
    )
    
    # Update with fraud analysis
    claim_data['ai_analysis'].update({
        'fraud_score': fraud_analysis['fraud_score'],
        'risk_level': fraud_analysis['risk_level'],
        'risk_factors': fraud_analysis['risk_factors'],
        'recommendation': fraud_analysis['recommendation'],
        'requires_manual_review': fraud_analysis['requires_manual_review'],
        'model_used': fraud_analysis.get('model_used', 'rule-based')
    })
    
    # Set status based on fraud score
    if fraud_analysis['fraud_score'] >= 70:
        claim_data['status'] = 'under_review'
    
    # Insert into database
    result = db.claims.insert_one(claim_data)
    
    print(f"✅ Created suspicious claim: {claim_data['claim_id']}")
    print(f"\n📊 Fraud Analysis Results:")
    print(f"   Score: {fraud_analysis['fraud_score']}/100")
    print(f"   Risk Level: {fraud_analysis['risk_level']}")
    print(f"   Model Used: {fraud_analysis.get('model_used')}")
    print(f"   Status: {claim_data['status']}")
    print(f"\n⚠️  Risk Factors ({len(fraud_analysis['risk_factors'])}):")
    for i, factor in enumerate(fraud_analysis['risk_factors'][:10], 1):
        print(f"   {i}. {factor}")
    
    print(f"\n🚩 Red Flags ({len(extracted_data['red_flags'])}):")
    for i, flag in enumerate(extracted_data['red_flags'][:5], 1):
        print(f"   {i}. {flag}")
    
    print(f"\n💡 Recommendation: {fraud_analysis['recommendation']}")
    
    print("\n" + "="*80)
    print("✅ TEST CLAIM CREATED SUCCESSFULLY!")
    print("="*80)
    print(f"\nTo view this claim:")
    print(f"1. Go to http://localhost:5173")
    print(f"2. Login as: {customer['email']}")
    print(f"3. Click 'Claims' → View Details on claim: {claim_data['claim_id']}")
    print(f"4. See the HIGH FRAUD SCORE and detailed analysis!")
    print("\n")

if __name__ == '__main__':
    create_high_fraud_claim()
