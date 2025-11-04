"""
Enhanced Fraud Detector with XGBoost Integration
================================================
This version uses XGBoost ML model alongside rule-based detection
"""

from datetime import datetime, timedelta
from models.database import db
import pickle
import os
import numpy as np
import pandas as pd

class FraudDetectorXGBoost:
    
    # Fraud detection thresholds
    HIGH_AMOUNT_THRESHOLD = 500000  # ₹5L
    MEDIUM_AMOUNT_THRESHOLD = 200000  # ₹2L
    MULTIPLE_CLAIMS_PERIOD = 180  # 6 months
    NEW_POLICY_PERIOD = 30  # days
    
    def __init__(self):
        """Initialize fraud detector with optional ML model"""
        self.use_ml = False
        self.model = None
        self.feature_names = None
        
        # Try to load XGBoost model
        try:
            model_path = 'models/fraud_xgboost_model.pkl'
            feature_path = 'models/feature_names.pkl'
            
            if os.path.exists(model_path) and os.path.exists(feature_path):
                with open(model_path, 'rb') as f:
                    self.model = pickle.load(f)
                
                with open(feature_path, 'rb') as f:
                    self.feature_names = pickle.load(f)
                
                self.use_ml = True
                print("✅ XGBoost model loaded successfully")
            else:
                print("⚠️  XGBoost model not found. Using rule-based detection.")
                
        except Exception as e:
            print(f"⚠️  Could not load XGBoost model: {e}")
            print("   Falling back to rule-based detection.")
    
    def calculate_fraud_score(self, claim_data, user_history, extracted_data, use_gemini_fallback=False):
        """
        Calculate fraud risk score (0-100)
        Flow: XGBoost (primary) → Gemini AI (fallback) → Rules (last resort)
        
        Args:
            claim_data: Current claim information
            user_history: User's previous claims
            extracted_data: OCR extracted data from Gemini
            use_gemini_fallback: If True, use Gemini for advanced fraud analysis on failure
        """
        
        # Try XGBoost first
        if self.use_ml and self.model is not None:
            result = self._calculate_ml_score(claim_data, user_history, extracted_data)
            
            # If XGBoost succeeded, return result
            if result.get('model_used') == 'xgboost':
                return result
        
        # XGBoost failed or not available
        print("⚠️  XGBoost not available, checking Gemini fallback...")
        
        # Try Gemini AI analysis if enabled
        if use_gemini_fallback:
            try:
                from services.ai_service import ai_service
                gemini_result = ai_service.analyze_fraud_with_ai(claim_data, user_history, extracted_data)
                
                if gemini_result.get('success'):
                    print("✅ Using Gemini AI fraud analysis")
                    return gemini_result['analysis']
                else:
                    print("⚠️  Gemini fraud analysis failed, using rules")
            except Exception as e:
                print(f"⚠️  Gemini fallback error: {e}")
        
        # Final fallback: rule-based detection
        print("ℹ️  Using rule-based fraud detection")
        return self._calculate_rule_based_score(claim_data, user_history, extracted_data)
    
    def _extract_features(self, claim_data, user_history, extracted_data):
        """Extract features for ML model - compatible with CSV-trained model"""
        
        features = {}
        
        # Amount features (matching CSV dataset)
        amount = claim_data.get('amount', 0)
        features['total_claim_amount'] = amount
        features['amount_log'] = np.log1p(amount)
        features['is_round_amount'] = 1 if amount % 100000 == 0 else 0
        features['is_high_amount'] = 1 if amount > 50000 else 0
        
        # Breakdown by type (map from our claim types)
        claim_type = claim_data.get('claim_type', 'health')
        if claim_type == 'health':
            features['injury_claim'] = amount
            features['property_claim'] = 0
            features['vehicle_claim'] = 0
        elif claim_type == 'motor':
            features['injury_claim'] = 0
            features['property_claim'] = 0
            features['vehicle_claim'] = amount
        elif claim_type == 'property':
            features['injury_claim'] = 0
            features['property_claim'] = amount
            features['vehicle_claim'] = 0
        else:
            features['injury_claim'] = amount / 3
            features['property_claim'] = amount / 3
            features['vehicle_claim'] = amount / 3
        
        # Time features
        created_at = claim_data.get('created_at', datetime.utcnow())
        if isinstance(created_at, str):
            created_at = datetime.fromisoformat(created_at.replace('Z', '+00:00'))
        
        features['incident_hour_of_the_day'] = created_at.hour
        features['is_weekend'] = 1 if created_at.weekday() >= 5 else 0
        features['is_night_time'] = 1 if created_at.hour >= 22 or created_at.hour <= 5 else 0
        
        # User/Policy features (with defaults)
        features['months_as_customer'] = 12  # Default assumption
        features['age'] = 35  # Default age
        features['policy_deductable'] = 1000
        features['policy_annual_premium'] = 5000
        features['umbrella_limit'] = 0
        features['capital-gains'] = 0
        features['capital-loss'] = 0
        features['auto_year'] = 2020
        
        # Incident details (estimated)
        features['number_of_vehicles_involved'] = 1 if claim_type == 'motor' else 0
        features['bodily_injuries'] = 1 if claim_type == 'health' else 0
        features['witnesses'] = 0
        
        # Document-based policy info
        red_flags = extracted_data.get('red_flags', [])
        features['has_police_report'] = 1 if 'police' in str(claim_data.get('description', '')).lower() else 0
        features['has_witnesses'] = 1 if 'witness' in str(claim_data.get('description', '')).lower() else 0
        
        # Policy age estimate based on user history
        if user_history:
            oldest_claim = min(user_history, key=lambda x: x.get('created_at', datetime.utcnow()))
            if isinstance(oldest_claim.get('created_at'), datetime):
                days_diff = (datetime.utcnow() - oldest_claim['created_at']).days
                features['policy_age_days'] = max(days_diff, 30)
                features['months_as_customer'] = max(days_diff // 30, 1)
            else:
                features['policy_age_days'] = 365
        else:
            features['policy_age_days'] = 30  # New customer
            features['months_as_customer'] = 1
        
        # Encoded categorical features (defaults - model will use what it learned)
        # These represent typical/average values
        features['policy_state_encoded'] = 0
        features['policy_csl_encoded'] = 0
        features['insured_sex_encoded'] = 0
        features['insured_education_level_encoded'] = 2  # Some college
        features['insured_occupation_encoded'] = 5  # Professional
        features['incident_type_encoded'] = 0
        features['collision_type_encoded'] = 0
        features['incident_severity_encoded'] = 1  # Minor by default
        features['authorities_contacted_encoded'] = 0
        features['police_report_available_encoded'] = features['has_police_report']
        features['property_damage_encoded'] = 1 if claim_type == 'property' else 0
        features['insured_hobbies_encoded'] = 0
        features['insured_relationship_encoded'] = 0
        
        return features
    
    def _calculate_ml_score(self, claim_data, user_history, extracted_data):
        """Calculate fraud score using XGBoost model"""
        
        try:
            # Extract features
            features = self._extract_features(claim_data, user_history, extracted_data)
            
            # Create DataFrame with correct feature order
            X = pd.DataFrame([features])
            X = X[self.feature_names]  # Ensure correct order
            
            # Predict
            fraud_probability = self.model.predict_proba(X)[0][1]
            fraud_score = int(fraud_probability * 100)
            
            # Get rule-based insights for explanation
            _, risk_factors = self._get_rule_based_factors(claim_data, user_history, extracted_data)
            
            return {
                'fraud_score': fraud_score,
                'risk_level': self._get_risk_level(fraud_score),
                'risk_factors': risk_factors,
                'recommendation': self._get_recommendation(fraud_score),
                'requires_manual_review': fraud_score > 60,
                'model_used': 'xgboost',
                'confidence': fraud_probability
            }
            
        except Exception as e:
            print(f"⚠️  ML prediction failed: {e}. Falling back to rules.")
            return self._calculate_rule_based_score(claim_data, user_history, extracted_data)
    
    def _calculate_rule_based_score(self, claim_data, user_history, extracted_data):
        """Original rule-based fraud detection"""
        
        score, risk_factors = self._get_rule_based_factors(claim_data, user_history, extracted_data)
        
        # Cap at 100
        final_score = min(score, 100)
        
        return {
            'fraud_score': final_score,
            'risk_level': self._get_risk_level(final_score),
            'risk_factors': risk_factors,
            'recommendation': self._get_recommendation(final_score),
            'requires_manual_review': final_score > 60,
            'model_used': 'rule-based'
        }
    
    def _get_rule_based_factors(self, claim_data, user_history, extracted_data):
        """Calculate rule-based score and factors"""
        
        score = 0
        risk_factors = []
        
        # 1. Amount-based risk
        amount_score, amount_factors = self._check_amount_risk(claim_data['amount'])
        score += amount_score
        risk_factors.extend(amount_factors)
        
        # 2. User history analysis
        history_score, history_factors = self._check_user_history(
            claim_data['user_id'], 
            user_history
        )
        score += history_score
        risk_factors.extend(history_factors)
        
        # 3. Document analysis risk
        doc_score, doc_factors = self._check_document_risk(extracted_data)
        score += doc_score
        risk_factors.extend(doc_factors)
        
        # 4. Timing patterns
        timing_score, timing_factors = self._check_timing_patterns(claim_data)
        score += timing_score
        risk_factors.extend(timing_factors)
        
        # 5. Tampering detection (from AI analysis)
        tampering_score, tampering_factors = self._check_tampering(claim_data)
        score += tampering_score
        risk_factors.extend(tampering_factors)
        
        # 6. Narrative consistency (from AI analysis)
        narrative_score, narrative_factors = self._check_narrative_consistency(claim_data)
        score += narrative_score
        risk_factors.extend(narrative_factors)
        
        return score, risk_factors
    
    def _check_amount_risk(self, amount):
        """Check if claim amount is suspicious"""
        score = 0
        factors = []
        
        if amount > self.HIGH_AMOUNT_THRESHOLD:
            score += 35
            factors.append(f"Very high claim amount: ₹{amount:,}")
        elif amount > self.MEDIUM_AMOUNT_THRESHOLD:
            score += 20
            factors.append(f"High claim amount: ₹{amount:,}")
        
        # Check for round numbers
        if amount > 100000 and amount % 100000 == 0:
            score += 10
            factors.append("Suspiciously round amount")
        
        return score, factors
    
    def _check_user_history(self, user_id, user_history):
        """Analyze user's claim history"""
        score = 0
        factors = []
        
        if not user_history:
            return score, factors
        
        recent_claims = len([c for c in user_history if c['status'] in ['approved', 'pending']])
        
        if recent_claims >= 3:
            score += 25
            factors.append(f"{recent_claims} claims in last 6 months")
        elif recent_claims == 2:
            score += 15
            factors.append("Multiple claims recently")
        
        rejected_claims = len([c for c in user_history if c['status'] == 'rejected'])
        if rejected_claims > 0:
            score += 20
            factors.append(f"{rejected_claims} previously rejected claims")
        
        return score, factors
    
    def _check_document_risk(self, extracted_data):
        """Analyze document-related risks"""
        score = 0
        factors = []
        
        if not extracted_data:
            return score, factors
        
        red_flags = extracted_data.get('red_flags', [])
        if red_flags:
            score += len(red_flags) * 10
            factors.extend([f"Document issue: {flag}" for flag in red_flags])
        
        confidence = extracted_data.get('confidence_score', 100)
        if confidence < 50:
            score += 20
            factors.append("Low AI confidence in document")
        
        missing = extracted_data.get('missing_information', [])
        if missing:
            score += len(missing) * 5
            factors.append(f"Missing information: {', '.join(missing)}")
        
        return score, factors
    
    def _check_timing_patterns(self, claim_data):
        """Check suspicious timing patterns"""
        score = 0
        factors = []
        
        created_at = claim_data.get('created_at', datetime.utcnow())
        if isinstance(created_at, str):
            created_at = datetime.fromisoformat(created_at.replace('Z', '+00:00'))
        
        if created_at.weekday() >= 5:
            score += 5
            factors.append("Claim filed on weekend")
        
        if created_at.hour >= 22 or created_at.hour <= 5:
            score += 10
            factors.append("Claim filed at unusual hour")
        
        return score, factors
    
    def _check_tampering(self, claim_data):
        """Check for document tampering indicators"""
        score = 0
        factors = []
        
        ai_analysis = claim_data.get('ai_analysis', {})
        tampering_check = ai_analysis.get('tampering_check', {})
        
        if tampering_check.get('tampering_detected'):
            confidence = tampering_check.get('confidence', 0)
            score += int(confidence * 30)  # Up to 30 points based on confidence
            factors.append("⚠️ Document tampering detected")
            
            suspicious_areas = tampering_check.get('suspicious_areas', [])
            if suspicious_areas:
                factors.extend([f"Suspicious: {area}" for area in suspicious_areas[:3]])
        
        authenticity = tampering_check.get('authenticity_score', 100)
        if authenticity < 70:
            score += (100 - authenticity) // 5  # Up to 6 points
            factors.append(f"Low document authenticity: {authenticity}%")
        
        return score, factors
    
    def _check_narrative_consistency(self, claim_data):
        """Check narrative consistency from AI validation"""
        score = 0
        factors = []
        
        ai_analysis = claim_data.get('ai_analysis', {})
        narrative_val = ai_analysis.get('narrative_validation', {})
        
        consistency_score = narrative_val.get('consistency_score', 100)
        if consistency_score < 70:
            score += (100 - consistency_score) // 3  # Up to 10 points
            factors.append(f"Narrative inconsistency detected ({consistency_score}% match)")
        
        inconsistencies = narrative_val.get('inconsistencies', [])
        if inconsistencies:
            score += len(inconsistencies) * 8
            factors.extend([f"Inconsistency: {inc}" for inc in inconsistencies[:3]])
        
        verification = narrative_val.get('verification_status', '')
        if verification == 'inconsistent':
            score += 15
            factors.append("Story doesn't match document evidence")
        elif verification == 'needs_review':
            score += 8
            factors.append("Narrative requires manual review")
        
        return score, factors
    
    def _get_risk_level(self, score):
        """Convert score to risk level"""
        if score >= 70:
            return "HIGH"
        elif score >= 40:
            return "MEDIUM"
        else:
            return "LOW"
    
    def _get_recommendation(self, score):
        """Get action recommendation based on score"""
        if score >= 80:
            return "REJECT - High fraud risk, recommend investigation"
        elif score >= 60:
            return "MANUAL_REVIEW - Requires detailed verification"
        elif score >= 40:
            return "VERIFY - Standard verification needed"
        else:
            return "APPROVE - Low risk, fast-track approval"
    
    def get_user_claim_history(self, user_id, days=180):
        """Get user's recent claim history"""
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        claims = db.claims.find({
            'user_id': user_id,
            'created_at': {'$gte': cutoff_date}
        })
        
        return list(claims)

# Singleton instance
fraud_detector = FraudDetectorXGBoost()
