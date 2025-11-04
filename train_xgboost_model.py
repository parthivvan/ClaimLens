"""
XGBoost Fraud Detection Model Training Script
==============================================
This script trains an XGBoost model to predict fraud in insurance claims.
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import xgboost as xgb
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score
import pickle
import os
from models.database import db

def extract_features_from_claim(claim):
    """Extract features from a claim document for ML model"""
    
    features = {}
    
    # Amount features
    features['amount'] = claim.get('amount', 0)
    features['amount_log'] = np.log1p(claim.get('amount', 0))
    features['is_round_amount'] = 1 if claim.get('amount', 0) % 100000 == 0 else 0
    
    # Time features
    created_at = claim.get('created_at', datetime.utcnow())
    features['hour_of_day'] = created_at.hour
    features['day_of_week'] = created_at.weekday()
    features['is_weekend'] = 1 if created_at.weekday() >= 5 else 0
    features['is_night_time'] = 1 if created_at.hour >= 22 or created_at.hour <= 5 else 0
    
    # Document features
    ai_analysis = claim.get('ai_analysis', {})
    extracted_data = ai_analysis.get('extracted_data', {})
    
    features['confidence_score'] = extracted_data.get('confidence_score', 100)
    features['red_flags_count'] = len(extracted_data.get('red_flags', []))
    features['missing_info_count'] = len(extracted_data.get('missing_information', []))
    features['document_count'] = len(claim.get('documents', []))
    
    # Claim type
    claim_type = claim.get('claim_type', 'health')
    features['is_health'] = 1 if claim_type == 'health' else 0
    features['is_motor'] = 1 if claim_type == 'motor' else 0
    features['is_property'] = 1 if claim_type == 'property' else 0
    
    # User history features (if available)
    features['user_claim_count'] = 0  # Will be calculated separately
    features['user_rejected_count'] = 0
    features['user_approved_count'] = 0
    
    return features


def prepare_training_data():
    """
    Prepare training data from MongoDB claims
    
    NOTE: This requires manual labeling of fraud cases!
    For now, we'll use the rule-based fraud score as a proxy.
    """
    
    print("📊 Fetching claims from database...")
    claims = list(db.claims.find({}))
    
    if len(claims) < 100:
        print(f"⚠️  WARNING: Only {len(claims)} claims found. Need at least 100 for training.")
        print("   Consider using synthetic data or waiting for more real data.")
        return None, None
    
    print(f"✅ Found {len(claims)} claims")
    
    # Extract features for each claim
    data = []
    labels = []
    
    for claim in claims:
        try:
            features = extract_features_from_claim(claim)
            
            # Get user's claim history
            user_id = claim.get('user_id')
            user_claims = list(db.claims.find({'user_id': user_id}))
            
            features['user_claim_count'] = len(user_claims)
            features['user_rejected_count'] = len([c for c in user_claims if c.get('status') == 'rejected'])
            features['user_approved_count'] = len([c for c in user_claims if c.get('status') == 'approved'])
            
            data.append(features)
            
            # Label creation (IMPORTANT: In production, use actual fraud labels)
            # For now, we'll use rule-based fraud score as proxy:
            # High score (>70) = likely fraud (1), Low score (<40) = legitimate (0)
            fraud_score = claim.get('ai_analysis', {}).get('fraud_score', 0)
            
            # Conservative labeling strategy
            if fraud_score > 70 or claim.get('status') == 'rejected':
                labels.append(1)  # Fraud
            elif fraud_score < 30 and claim.get('status') == 'approved':
                labels.append(0)  # Legitimate
            else:
                # Skip ambiguous cases
                data.pop()
                continue
                
        except Exception as e:
            print(f"⚠️  Error processing claim {claim.get('_id')}: {e}")
            continue
    
    print(f"✅ Prepared {len(data)} training examples")
    print(f"   Fraud cases: {sum(labels)}")
    print(f"   Legitimate cases: {len(labels) - sum(labels)}")
    
    if len(data) < 50:
        print("⚠️  Not enough clean data for training. Need at least 50 examples.")
        return None, None
    
    # Convert to DataFrame
    df = pd.DataFrame(data)
    
    return df, labels


def train_model(X, y):
    """Train XGBoost model"""
    
    print("\n🎯 Training XGBoost model...")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"Training set: {len(X_train)} samples")
    print(f"Test set: {len(X_test)} samples")
    
    # Train XGBoost classifier
    model = xgb.XGBClassifier(
        max_depth=4,
        learning_rate=0.1,
        n_estimators=100,
        objective='binary:logistic',
        eval_metric='logloss',
        random_state=42,
        scale_pos_weight=len(y_train) / sum(y_train)  # Handle class imbalance
    )
    
    # Fit model
    model.fit(
        X_train, y_train,
        eval_set=[(X_test, y_test)],
        verbose=False
    )
    
    # Predictions
    y_pred = model.predict(X_test)
    y_pred_proba = model.predict_proba(X_test)[:, 1]
    
    # Evaluation
    print("\n📈 Model Performance:")
    print("=" * 50)
    print(classification_report(y_test, y_pred, target_names=['Legitimate', 'Fraud']))
    
    print("\nConfusion Matrix:")
    cm = confusion_matrix(y_test, y_pred)
    print(cm)
    
    print(f"\nROC-AUC Score: {roc_auc_score(y_test, y_pred_proba):.4f}")
    
    # Feature importance
    print("\n🔍 Top 10 Important Features:")
    feature_importance = pd.DataFrame({
        'feature': X.columns,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    print(feature_importance.head(10))
    
    return model, feature_importance


def save_model(model, feature_names):
    """Save trained model to disk"""
    
    # Create models directory if it doesn't exist
    os.makedirs('models', exist_ok=True)
    
    # Save model
    model_path = 'models/fraud_xgboost_model.pkl'
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
    
    print(f"\n💾 Model saved to: {model_path}")
    
    # Save feature names for later use
    feature_path = 'models/feature_names.pkl'
    with open(feature_path, 'wb') as f:
        pickle.dump(feature_names, f)
    
    print(f"💾 Feature names saved to: {feature_path}")
    
    return model_path


def main():
    """Main training pipeline"""
    
    print("=" * 60)
    print("🤖 XGBoost Fraud Detection Model Training")
    print("=" * 60)
    
    # Step 1: Prepare data
    X, y = prepare_training_data()
    
    if X is None or len(X) < 50:
        print("\n❌ ERROR: Not enough data for training!")
        print("\n📝 Solutions:")
        print("1. Wait until you have at least 100 claims in the database")
        print("2. Manually label existing claims as fraud/legitimate")
        print("3. Use synthetic data generation (see generate_synthetic_data.py)")
        return
    
    # Step 2: Train model
    model, feature_importance = train_model(X, y)
    
    # Step 3: Save model
    model_path = save_model(model, X.columns.tolist())
    
    print("\n✅ Training complete!")
    print(f"\n📌 Next steps:")
    print(f"1. Review model performance above")
    print(f"2. Update fraud_detector.py to use this model")
    print(f"3. Test with new claims")
    print(f"4. Retrain periodically with new data")


if __name__ == "__main__":
    main()
