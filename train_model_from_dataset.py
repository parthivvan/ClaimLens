"""
Train XGBoost Model from CSV Dataset
=====================================
This script trains an XGBoost model using the insurance claims dataset
"""

import pandas as pd
import numpy as np
from datetime import datetime
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score, accuracy_score
from sklearn.preprocessing import LabelEncoder
import pickle
import os

def load_and_prepare_data():
    """Load insurance claims dataset and prepare features"""
    
    print("📊 Loading dataset...")
    
    # Load the main insurance claims dataset
    df = pd.read_csv('datasets/insurance_claims.csv')
    
    print(f"✅ Loaded {len(df)} insurance claims")
    print(f"   Columns: {len(df.columns)}")
    print(f"   Fraud cases: {df['fraud_reported'].value_counts().get('Y', 0)}")
    print(f"   Legitimate cases: {df['fraud_reported'].value_counts().get('N', 0)}")
    
    # Create fraud label (1 = fraud, 0 = legitimate)
    df['is_fraud'] = (df['fraud_reported'] == 'Y').astype(int)
    
    # Select and engineer features relevant to our ClaimLens system
    features_to_use = [
        'months_as_customer',
        'age',
        'policy_deductable',
        'policy_annual_premium',
        'umbrella_limit',
        'capital-gains',
        'capital-loss',
        'incident_hour_of_the_day',
        'number_of_vehicles_involved',
        'bodily_injuries',
        'witnesses',
        'total_claim_amount',
        'injury_claim',
        'property_claim',
        'vehicle_claim',
        'auto_year'
    ]
    
    # Categorical features to encode
    categorical_features = [
        'policy_state',
        'policy_csl',
        'insured_sex',
        'insured_education_level',
        'insured_occupation',
        'incident_type',
        'collision_type',
        'incident_severity',
        'authorities_contacted',
        'police_report_available',
        'property_damage',
        'insured_hobbies',
        'insured_relationship'
    ]
    
    print("\n🔄 Engineering features...")
    
    # Encode categorical features
    label_encoders = {}
    for col in categorical_features:
        if col in df.columns:
            le = LabelEncoder()
            df[col + '_encoded'] = le.fit_transform(df[col].astype(str))
            label_encoders[col] = le
            features_to_use.append(col + '_encoded')
    
    # Add derived features similar to our ClaimLens system
    df['amount_log'] = np.log1p(df['total_claim_amount'])
    df['is_round_amount'] = (df['total_claim_amount'] % 1000 == 0).astype(int)
    df['is_high_amount'] = (df['total_claim_amount'] > 50000).astype(int)
    df['is_weekend'] = pd.to_datetime(df['incident_date']).dt.dayofweek >= 5
    df['is_night_time'] = ((df['incident_hour_of_the_day'] >= 22) | 
                           (df['incident_hour_of_the_day'] <= 5)).astype(int)
    df['policy_age_days'] = df['months_as_customer'] * 30
    df['has_police_report'] = (df['police_report_available'] == 'YES').astype(int)
    df['has_witnesses'] = (df['witnesses'] > 0).astype(int)
    
    features_to_use.extend([
        'amount_log',
        'is_round_amount',
        'is_high_amount',
        'is_weekend',
        'is_night_time',
        'policy_age_days',
        'has_police_report',
        'has_witnesses'
    ])
    
    # Remove duplicates and ensure all features exist
    features_to_use = [f for f in features_to_use if f in df.columns]
    features_to_use = list(dict.fromkeys(features_to_use))  # Remove duplicates
    
    print(f"✅ Engineered {len(features_to_use)} features")
    
    # Handle missing values
    X = df[features_to_use].fillna(0)
    y = df['is_fraud']
    
    return X, y, features_to_use, label_encoders


def train_model(X, y, feature_names):
    """Train XGBoost model"""
    
    print("\n🎯 Training XGBoost model...")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"   Training set: {len(X_train)} samples")
    print(f"   Test set: {len(X_test)} samples")
    print(f"   Fraud rate in training: {y_train.mean():.1%}")
    print(f"   Fraud rate in test: {y_test.mean():.1%}")
    
    # Calculate scale_pos_weight for imbalanced dataset
    scale_pos_weight = (y_train == 0).sum() / (y_train == 1).sum()
    
    # Train XGBoost classifier
    model = xgb.XGBClassifier(
        max_depth=6,
        learning_rate=0.1,
        n_estimators=200,
        objective='binary:logistic',
        eval_metric='logloss',
        random_state=42,
        scale_pos_weight=scale_pos_weight,
        min_child_weight=1,
        subsample=0.8,
        colsample_bytree=0.8
    )
    
    print("\n⏳ Training in progress...")
    
    # Fit model with evaluation
    model.fit(
        X_train, y_train,
        eval_set=[(X_test, y_test)],
        verbose=False
    )
    
    # Predictions
    y_pred = model.predict(X_test)
    y_pred_proba = model.predict_proba(X_test)[:, 1]
    
    # Evaluation
    print("\n" + "=" * 60)
    print("📈 MODEL PERFORMANCE")
    print("=" * 60)
    
    accuracy = accuracy_score(y_test, y_pred)
    print(f"\n✅ Accuracy: {accuracy:.2%}")
    
    print("\n📊 Classification Report:")
    print(classification_report(y_test, y_pred, 
                                target_names=['Legitimate', 'Fraud'],
                                digits=3))
    
    print("📊 Confusion Matrix:")
    cm = confusion_matrix(y_test, y_pred)
    print(f"   True Negatives:  {cm[0][0]:>5} (Correctly identified legitimate)")
    print(f"   False Positives: {cm[0][1]:>5} (Legitimate flagged as fraud)")
    print(f"   False Negatives: {cm[1][0]:>5} (Fraud missed)")
    print(f"   True Positives:  {cm[1][1]:>5} (Correctly identified fraud)")
    
    roc_auc = roc_auc_score(y_test, y_pred_proba)
    print(f"\n🎯 ROC-AUC Score: {roc_auc:.4f}")
    
    # Feature importance
    print("\n🔍 Top 15 Most Important Features:")
    print("-" * 60)
    feature_importance = pd.DataFrame({
        'feature': feature_names,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    for idx, row in feature_importance.head(15).iterrows():
        print(f"   {row['feature']:<30} {row['importance']:.4f}")
    
    return model, feature_importance, {
        'accuracy': accuracy,
        'roc_auc': roc_auc,
        'confusion_matrix': cm
    }


def save_model(model, feature_names, label_encoders, metrics):
    """Save trained model and metadata"""
    
    # Create models directory
    os.makedirs('models', exist_ok=True)
    
    # Save model
    model_path = 'models/fraud_xgboost_model.pkl'
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
    
    print(f"\n💾 Model saved to: {model_path}")
    
    # Save feature names
    feature_path = 'models/feature_names.pkl'
    with open(feature_path, 'wb') as f:
        pickle.dump(feature_names, f)
    
    print(f"💾 Feature names saved to: {feature_path}")
    
    # Save label encoders
    encoders_path = 'models/label_encoders.pkl'
    with open(encoders_path, 'wb') as f:
        pickle.dump(label_encoders, f)
    
    print(f"💾 Label encoders saved to: {encoders_path}")
    
    # Save metadata
    metadata = {
        'trained_date': datetime.now().isoformat(),
        'num_features': len(feature_names),
        'accuracy': metrics['accuracy'],
        'roc_auc': metrics['roc_auc'],
        'feature_names': feature_names
    }
    
    metadata_path = 'models/model_metadata.pkl'
    with open(metadata_path, 'wb') as f:
        pickle.dump(metadata, f)
    
    print(f"💾 Metadata saved to: {metadata_path}")
    
    return model_path


def main():
    """Main training pipeline"""
    
    print("=" * 60)
    print("🤖 XGBoost Fraud Detection Model Training")
    print("   Using Insurance Claims Dataset")
    print("=" * 60)
    
    try:
        # Step 1: Load and prepare data
        X, y, feature_names, label_encoders = load_and_prepare_data()
        
        # Step 2: Train model
        model, feature_importance, metrics = train_model(X, y, feature_names)
        
        # Step 3: Save model
        model_path = save_model(model, feature_names, label_encoders, metrics)
        
        print("\n" + "=" * 60)
        print("✅ TRAINING COMPLETE!")
        print("=" * 60)
        print(f"\n📊 Model Performance Summary:")
        print(f"   ✅ Accuracy: {metrics['accuracy']:.2%}")
        print(f"   ✅ ROC-AUC: {metrics['roc_auc']:.4f}")
        print(f"   ✅ Features: {len(feature_names)}")
        
        cm = metrics['confusion_matrix']
        fraud_detection_rate = cm[1][1] / (cm[1][1] + cm[1][0]) if (cm[1][1] + cm[1][0]) > 0 else 0
        print(f"   ✅ Fraud Detection Rate: {fraud_detection_rate:.1%}")
        
        print(f"\n📌 Next Steps:")
        print(f"   1. ✅ Model is ready to use!")
        print(f"   2. Restart Flask app: python app.py")
        print(f"   3. Test with: python test_xgboost_fraud.py")
        print(f"   4. Your fraud detector will now use ML predictions")
        
        print(f"\n💡 Model will automatically load on next app startup!")
        
    except Exception as e:
        print(f"\n❌ ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        return False
    
    return True


if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)
