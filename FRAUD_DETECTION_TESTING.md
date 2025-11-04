"""
Instructions for Testing Enhanced Fraud Detection
=================================================

The enhanced fraud detection system is now active! Here's how to verify it works:

## METHOD 1: Upload a New Suspicious Document ✅ RECOMMENDED

1. **Login to Frontend**
   - Go to: http://localhost:5173
   - Login as customer (any user)

2. **Create a New Claim**
   - Click "Submit New Claim"
   - Fill in details
   - Upload a SUSPICIOUS document with issues like:
     * Blurry/poor quality image
     * Handwritten amounts
     * Missing official stamps
     * Altered text
     * Unrealistic amounts (like ₹9,999,999)

3. **Check Fraud Score**
   - After submission, click "View Details"
   - Look for:
     ✓ Fraud Score (should be HIGHER for suspicious docs)
     ✓ Risk Factors (lists specific issues found)
     ✓ Model Badge (shows XGBoost/Gemini AI/Rule-based)
     ✓ Red Flags section (AI-detected issues)

---

## METHOD 2: Re-analyze Existing Claim

Run this command with any claim ID:

```bash
python reanalyze_claim.py CLM123456
```

This will show:
- OLD fraud score (from original analysis)
- NEW fraud score (with enhanced detection)
- Comparison showing the difference

---

## METHOD 3: Check What Makes a Document Suspicious

The AI now checks for these RED FLAGS:

🚩 **Visual Issues:**
   - Altered or tampered text/numbers
   - Mismatched fonts or inconsistent formatting
   - Poor image quality that hides details
   - Handwritten amounts on printed bills

🚩 **Document Issues:**
   - Missing official stamps, signatures, or letterhead
   - Unprofessional document appearance
   - Generic or fake provider names
   - Duplicate/copied text patterns

🚩 **Content Issues:**
   - Unusually round or inflated amounts (₹5,00,000 exactly)
   - Date inconsistencies or impossible dates
   - Missing critical information (registration, license)

🚩 **Narrative Issues:**
   - Story doesn't match document evidence
   - Inconsistencies between description and bill

---

## What You'll See:

### ✅ LEGITIMATE CLAIM (Low Score: 0-40)
```
Fraud Score: 15
Risk Level: LOW
Risk Factors:
  • None detected
Model Used: xgboost
```

### ⚠️  SUSPICIOUS CLAIM (Medium Score: 40-70)
```
Fraud Score: 55
Risk Level: MEDIUM
Risk Factors:
  • Document issue: Missing official stamp
  • High claim amount: ₹450,000
  • Low AI confidence in document
Model Used: xgboost
```

### 🚨 FRAUDULENT CLAIM (High Score: 70-100)
```
Fraud Score: 85
Risk Level: HIGH
Risk Factors:
  • ⚠️ Document tampering detected
  • Document issue: Altered text detected
  • Document issue: Unprofessional formatting
  • Very high claim amount: ₹900,000
  • Suspiciously round amount
  • Narrative inconsistency detected
  • Story doesn't match document evidence
Model Used: gemini_ai
```

---

## Current System Status:

✅ XGBoost Model: LOADED (80% accuracy)
✅ Gemini AI: ACTIVE (for OCR + fallback)
✅ Enhanced Prompts: ACTIVE (fraud-focused)
✅ 6-Layer Detection:
   1. Amount-based risk
   2. User history
   3. Document quality (red flags)
   4. Timing patterns
   5. Tampering detection (NEW)
   6. Narrative consistency (NEW)

---

## Quick Test:

Want to see it in action immediately?

1. **Create a fake bill** with:
   - Round amount: ₹5,00,000
   - Poor quality image
   - Handwritten total
   - No official stamp

2. **Upload as new claim**

3. **Check fraud score** - Should be 60+ (HIGH RISK)

The system will catch these issues and flag them!

---

## Need Help?

- Check logs: `tail -f app.log` (on Windows: open app.log)
- Flask running: http://localhost:5000
- Frontend running: http://localhost:5173
- Test existing claim: `python reanalyze_claim.py <CLAIM_ID>`
