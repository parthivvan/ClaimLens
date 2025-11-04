# Currency Conversion & XGBoost Integration Guide

## 🔄 Part 1: Currency Conversion ($ → ₹)

### What's Being Changed
Converting all dollar amounts to Indian Rupees (₹) throughout the application.

### Files Modified
1. **AdminDashboard.tsx** - Recent claims amount display
2. **AdminClaimsPage.tsx** - Claims list and modal
3. **CustomerDashboard.tsx** - Customer claims display  
4. **ClaimsListPage.tsx** - Claims list
5. **ClaimDetailsPage.tsx** - Claim amount, approved amount, extracted amount
6. **NewClaimPage.tsx** - Claim amount input preview
7. **AnalyticsPage.tsx** - Total amounts, average amounts

### Changes Applied
All instances of `$` have been replaced with `₹` symbol, maintaining the same formatting:
- Before: `$claim.amount?.toLocaleString()`
- After: `₹claim.amount?.toLocaleString()`

---

## 🤖 Part 2: XGBoost vs Current System

### ⚠️ IMPORTANT: Your System Does NOT Use XGBoost!

**Current Fraud Detection System:**
- **Location:** `services/fraud_detector.py`
- **Type:** Rule-based heuristic algorithm
- **Scoring:** 0-100 based on business rules
- **Components:**
  1. Amount Risk (30 points) - Unusual claim amounts
  2. Historical Risk (25 points) - User's claim history
  3. Document Risk (20 points) - Missing or incomplete documents
  4. Timing Risk (15 points) - Suspicious timing patterns
  5. Policy Age Risk (10 points) - New policy red flags

**AI Components Actually Used:**
- **Google Gemini AI** (`services/ai_service.py`) - Document analysis and data extraction only
- **NO machine learning model** for fraud prediction
- **NO XGBoost** currently integrated

---

## 📋 How to Integrate XGBoost (If You Want It)

### Prerequisites
```bash
pip install xgboost scikit-learn pandas numpy
```

### Step 1: Prepare Training Data
Create a dataset with historical claims:
```python
# training_data.csv format:
claim_id,amount,policy_age_days,claim_count_30days,documents_count,hour_of_day,is_fraud
CLM001,50000,120,1,3,14,0
CLM002,250000,5,5,1,3,1
# ... more examples
```

### Step 2: Train XGBoost Model
Create `train_fraud_model.py`:
```python
import pandas as pd
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
import pickle

# Load training data
df = pd.read_csv('training_data.csv')

# Features
feature_cols = ['amount', 'policy_age_days', 'claim_count_30days', 
                'documents_count', 'hour_of_day']
X = df[feature_cols]
y = df['is_fraud']

# Split data
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Train XGBoost model
model = xgb.XGBClassifier(
    max_depth=6,
    learning_rate=0.1,
    n_estimators=100,
    objective='binary:logistic',
    random_state=42
)

model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
print(classification_report(y_test, y_pred))

# Save model
with open('models/fraud_model.pkl', 'wb') as f:
    pickle.dump(model, f)

print("Model saved to models/fraud_model.pkl")
```

### Step 3: Update fraud_detector.py
Add XGBoost prediction method:
```python
import pickle
import xgboost as xgb

class FraudDetector:
    def __init__(self):
        # Load trained model
        try:
            with open('models/fraud_model.pkl', 'rb') as f:
                self.xgb_model = pickle.load(f)
            self.use_ml = True
        except:
            self.use_ml = False
            print("XGBoost model not found, using rule-based system")
    
    def predict_fraud_ml(self, claim_data):
        """Use XGBoost for fraud prediction"""
        if not self.use_ml:
            # Fallback to rule-based
            return self.calculate_fraud_score(claim_data)
        
        # Prepare features for model
        features = {
            'amount': claim_data.get('amount', 0),
            'policy_age_days': claim_data.get('policy_age_days', 0),
            'claim_count_30days': claim_data.get('claim_count', 0),
            'documents_count': len(claim_data.get('documents', [])),
            'hour_of_day': claim_data.get('hour', 12)
        }
        
        # Convert to DataFrame for XGBoost
        import pandas as pd
        X = pd.DataFrame([features])
        
        # Get prediction probability
        fraud_prob = self.xgb_model.predict_proba(X)[0][1]
        
        # Convert to 0-100 score
        fraud_score = int(fraud_prob * 100)
        
        return {
            'fraud_score': fraud_score,
            'model_used': 'xgboost',
            'confidence': fraud_prob
        }
```

### Step 4: Collect Training Data
Since you don't have labeled fraud data yet:

**Option A: Manual Labeling**
- Export all approved/rejected claims
- Admin manually labels which were fraudulent
- Build dataset over time

**Option B: Use Current System**
- Use current rule-based scores as training labels
- High risk (>70) = potential fraud
- Low risk (<30) = legitimate
- Train model to replicate current logic, then improve

**Option C: Semi-Supervised**
- Start with rule-based labels
- Admin corrects false positives/negatives
- Retrain model periodically

### Step 5: Model Deployment
1. Train model with sufficient data (at least 500-1000 examples)
2. Save model to `models/fraud_model.pkl`
3. Update `fraud_detector.py` to use ML predictions
4. Keep rule-based system as fallback
5. Monitor performance and retrain monthly

---

## 📊 Comparison: Rule-Based vs XGBoost

| Aspect | Current (Rule-Based) | XGBoost |
|--------|---------------------|---------|
| **Setup** | ✅ Already working | ❌ Needs training data |
| **Maintenance** | ⚠️ Manual rule updates | ✅ Learns from data |
| **Accuracy** | ⚠️ Fixed rules | ✅ Adapts to patterns |
| **Explainability** | ✅ Clear rules | ⚠️ Black box |
| **Data Required** | ✅ None | ❌ 500+ labeled claims |
| **Speed** | ✅ Very fast | ✅ Fast |

---

## 🎯 Recommendation

**For Now:** Keep rule-based system because:
- ✅ Already working and tested
- ✅ No training data available yet
- ✅ Easy to understand and adjust
- ✅ Google Gemini AI handles document analysis

**Future:** Implement XGBoost when:
- You have 500+ claims with fraud labels
- Admin has identified actual fraud cases
- You want to detect complex fraud patterns
- Rule-based system shows limitations

---

## 📝 Summary
- ✅ **Currency converted:** All $ symbols changed to ₹
- ⚠️ **No XGBoost currently:** System uses rule-based fraud detection
- 📖 **Guide provided:** Follow steps above to add XGBoost if needed
- 🎯 **Current AI:** Google Gemini analyzes documents, rules calculate fraud risk
