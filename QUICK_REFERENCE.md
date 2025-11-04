# 🚀 ClaimLens Fraud Detection - Quick Reference

## ⚡ Quick Start

```bash
# 1. Start Flask Backend
python app.py

# 2. Start Frontend (new terminal)
cd claimlens-frontend
npm run dev

# 3. Test the system
python test_complete_flow.py
```

---

## 🎯 How It Works (Simple Version)

```
User uploads document
    ↓
Gemini reads document (OCR)
    ↓
XGBoost analyzes fraud (ML)
    ↓ (if fails)
Gemini analyzes fraud (AI)
    ↓ (if fails)
Rules analyze fraud (Backup)
    ↓
Fraud score displayed
```

---

## 💻 Code Snippets

### Enable/Disable Gemini Fallback

**File:** `routes/claims.py`

```python
# WITH Gemini fallback (✅ Recommended)
fraud_analysis = fraud_detector.calculate_fraud_score(
    claim_data, user_history, extracted_data,
    use_gemini_fallback=True
)

# WITHOUT Gemini fallback
fraud_analysis = fraud_detector.calculate_fraud_score(
    claim_data, user_history, extracted_data,
    use_gemini_fallback=False
)
```

### Check Model Performance

```python
from services.fraud_detector_xgboost import fraud_detector

print(f"XGBoost Active: {fraud_detector.use_ml}")
print(f"Features: {len(fraud_detector.feature_names)}")
```

### Retrain XGBoost

```bash
# Add new data to datasets/ folder
# Then run:
python train_model_from_dataset.py

# Restart Flask to load new model
python app.py
```

---

## 📊 Model Performance

| Metric | Value |
|--------|-------|
| **Accuracy** | 80.00% |
| **ROC-AUC** | 0.7981 |
| **Fraud Detection Rate** | 61.2% |
| **False Positives** | 21/200 (10.5%) |
| **False Negatives** | 19/200 (9.5%) |
| **Speed** | <100ms |

---

## 🎨 Frontend Model Badges

```tsx
// Displays in ClaimDetailsPage.tsx
🤖 XGBoost ML     → Purple badge (Primary ML)
✨ Gemini AI      → Blue badge (AI fallback)
📋 Rule-Based     → Gray badge (Last resort)
```

---

## 🔍 Fraud Score Guide

| Score | Risk | Action |
|-------|------|--------|
| 0-29 | **LOW** | Auto-approve (if < ₹50K) |
| 30-59 | **MEDIUM** | Manual review |
| 60-79 | **HIGH** | Detailed investigation |
| 80-100 | **CRITICAL** | Immediate escalation |

---

## 🧪 Testing Commands

```bash
# Test XGBoost model
python test_xgboost_fraud.py

# Test complete flow
python test_complete_flow.py

# Check model files
ls models/
# Should see:
# - fraud_xgboost_model.pkl
# - feature_names.pkl
# - label_encoders.pkl
# - model_metadata.pkl
```

---

## 📁 Key Files

### Backend
- `services/fraud_detector_xgboost.py` - Main fraud detector
- `services/ai_service.py` - Gemini OCR + AI analysis
- `routes/claims.py` - Claim submission endpoint
- `models/fraud_xgboost_model.pkl` - Trained model

### Frontend
- `src/pages/customer/ClaimDetailsPage.tsx` - Shows fraud analysis
- Model badge display
- Analysis summary display

### Training
- `train_model_from_dataset.py` - Train new model
- `datasets/` - Training data folder

---

## 💡 Common Tasks

### Add More Training Data
1. Put CSV files in `datasets/` folder
2. Run: `python train_model_from_dataset.py`
3. Restart Flask: `python app.py`

### Check Which Model is Used
Look in MongoDB or frontend:
```python
claim['ai_analysis']['model_used']
# Returns: 'xgboost', 'gemini-ai', or 'rule-based'
```

### View Logs
```bash
# Flask logs show which model was used
Fraud detection: xgboost - Score: 35
```

---

## 🔧 Troubleshooting

### XGBoost not loading?
```bash
# Check model files exist
ls models/fraud_xgboost_model.pkl

# Retrain if missing
python train_model_from_dataset.py
```

### Gemini fallback not working?
Check `.env` file:
```bash
GEMINI_API_KEY=your_key_here
```

### Frontend not showing model badge?
Check database has `model_used` field:
```javascript
claim.ai_analysis.model_used
```

---

## 💰 Cost per Claim

| Component | Cost |
|-----------|------|
| Gemini OCR | $0.0025 |
| XGBoost | FREE |
| Gemini Fallback | $0.002 (rare) |
| Rules | FREE |
| **Average** | **$0.0025** |

---

## 📚 Documentation

1. `INTEGRATION_SUMMARY.md` - Complete overview
2. `FRAUD_DETECTION_FLOW.md` - Detailed flow
3. `SYSTEM_ARCHITECTURE.md` - Visual diagrams
4. `ML_INTEGRATION_COMPLETE.md` - ML setup
5. `XGBOOST_SETUP_GUIDE.md` - Training guide

---

## ✅ System Status

```
OCR (Gemini) ............... ✅ Active
XGBoost ML ................. ✅ Loaded (80% accuracy)
Gemini Fallback ............ ✅ Enabled
Rule-Based Backup .......... ✅ Active
Frontend Display ........... ✅ Model badges working
Database Storage ........... ✅ Tracking model_used
```

---

## 🎯 Next Steps

1. ✅ **System is ready** - Start Flask and submit claims
2. 📊 **Monitor** - Check which model is used most
3. 🔄 **Retrain** - Add more data monthly
4. 📈 **Optimize** - Fine-tune based on performance

---

## 🆘 Quick Help

**Q: Which model is best?**  
A: XGBoost (fast, accurate, free) → Use this primarily

**Q: When is Gemini used?**  
A: Only when XGBoost fails (rare)

**Q: Can I disable Gemini?**  
A: Yes, set `use_gemini_fallback=False` in routes/claims.py

**Q: How to retrain?**  
A: `python train_model_from_dataset.py`

**Q: Where are fraud scores stored?**  
A: MongoDB: `claims.ai_analysis.fraud_score`

---

**🎉 You're all set! Your fraud detection is production-ready!**
