# 🔄 ClaimLens - Complete System Flow Documentation

## 📊 **SYSTEM ARCHITECTURE OVERVIEW**

### **Technology Stack:**
- **Frontend:** React 18.3 + TypeScript + Vite + Tailwind CSS
- **Backend:** Flask 3.1.2 (Python)
- **Database:** MongoDB Atlas (Cloud)
- **AI/ML:** Google Gemini AI (gemini-1.5-flash) for document analysis
- **Fraud Detection:** Rule-based algorithm (NOT XGBoost - uses heuristic scoring)
- **Authentication:** JWT (JSON Web Tokens)

---

## 🎯 **COMPLETE CLAIM SUBMISSION FLOW**

### **Step 1: Customer Submits Claim**
**Location:** `/customer/claims/new` (NewClaimPage.tsx)

```
Customer fills form:
├─ Policy Number (min 5 chars)
├─ Claim Type (Health/Motor/Property)
├─ Description (min 20 chars)
├─ Amount (optional)
└─ Documents (1-5 files, max 10MB each)

↓ Validates step-by-step ↓

Frontend → POST /api/claims/create with FormData
```

### **Step 2: Backend Receives Claim**
**Location:** `routes/claims.py` → `create_claim()`

```python
1. ✅ Validate form data (policy_number, claim_type, description)
2. ✅ Validate files (count ≤ 5, size ≤ 10MB each)
3. ✅ Create initial claim object with user_id
4. ✅ Save documents to uploads/ folder
5. ✅ START AI PROCESSING ⬇️
```

### **Step 3: AI Document Analysis** 🤖
**Location:** `services/ai_service.py` → `extract_document_data()`

```python
AI Service (Google Gemini):
├─ Loads first document image
├─ Sends to Gemini with extraction prompt
├─ Extracts structured data:
│   ├─ document_type (bill/invoice/report)
│   ├─ claim_amount
│   ├─ date_of_service
│   ├─ provider_name
│   ├─ patient_name / damage description
│   ├─ diagnosis
│   ├─ items (line items)
│   ├─ red_flags (suspicious patterns)
│   ├─ missing_information
│   ├─ document_quality (clear/blurry/damaged)
│   └─ confidence_score (0-100)
│
├─ Validates claim narrative vs document
├─ Detects document tampering (authenticity check)
└─ Returns extracted_data object
```

**Note:** This is where the AI model runs! It's **Google Gemini API**, not XGBoost. The system does NOT use XGBoost for ML predictions.

### **Step 4: Fraud Detection Analysis** 🚨
**Location:** `services/fraud_detector.py` → `calculate_fraud_score()`

```python
Fraud Detection (Rule-Based Algorithm):

Score Calculation (0-100):
├─ Amount Risk (max 30 points):
│   ├─ > ₹5L → +30 points
│   ├─ ₹2L-5L → +20 points
│   └─ < ₹2L → +10 points
│
├─ User History (max 25 points):
│   ├─ Multiple claims in 6 months → +15 points
│   ├─ Previous rejections → +10 points
│   └─ Suspicious patterns → +5 points
│
├─ Document Analysis (max 20 points):
│   ├─ Red flags from AI → +10 points
│   ├─ Poor quality → +5 points
│   └─ Missing info → +5 points
│
├─ Timing Patterns (max 15 points):
│   ├─ Weekend/holiday claim → +5 points
│   ├─ Late night → +5 points
│   └─ Suspicious timing → +5 points
│
└─ Policy Age (max 10 points):
    └─ New policy (< 30 days) → +10 points

Risk Level Assignment:
├─ 0-30   → LOW RISK (auto-approve if < ₹50k)
├─ 31-70  → MEDIUM RISK (manual review)
└─ 71-100 → HIGH RISK (flag for investigation)
```

**Automatic Status Assignment:**
```python
if fraud_score >= 80:
    status = 'under_review'
elif fraud_score < 30 and amount < 50000:
    status = 'approved'  # Auto-approved!
    approved_amount = amount
else:
    status = 'pending'
```

### **Step 5: Save to Database**
**Location:** `models/database.py` → `create_claim()`

```python
MongoDB Document Structure:
{
  "_id": ObjectId("..."),
  "claim_id": "CLM-2025-001",
  "user_id": "690940b2af064c1759ba5d4c",
  "policy_number": "POL12345",
  "claim_type": "Health",
  "description": "...",
  "amount": 25000,
  "status": "pending",
  "documents": ["uploads/CLM-2025-001/doc1.jpg"],
  "ai_analysis": {
    "processed": true,
    "fraud_score": 45,
    "risk_level": "MEDIUM",
    "risk_factors": ["Amount above average", "New policy"],
    "recommendation": "Requires manual review",
    "requires_manual_review": true,
    "extracted_data": {...},
    "narrative_validation": {...},
    "tampering_check": {...}
  },
  "created_at": ISODate("2025-11-04T..."),
  "updated_at": ISODate("2025-11-04T...")
}
```

### **Step 6: Frontend Updates**
**Location:** Customer views claim list

```typescript
// After successful submission
navigate('/customer/claims', { 
  state: { refresh: true },  // Signal to refresh data
  replace: true 
});

// ClaimsListPage detects state.refresh
useEffect(() => {
  if (location.state?.refresh) {
    loadClaims();  // Fetches fresh data with timestamp
    window.history.replaceState({}, document.title);
  }
}, [location]);
```

---

## 👨‍💼 **ADMIN APPROVAL FLOW**

### **Step 1: Admin Views Dashboard**
**Location:** `/admin/dashboard` (AdminDashboard.tsx)

```typescript
Dashboard loads:
├─ GET /api/admin/analytics?_t=<timestamp>
│   Returns:
│   ├─ total_claims: 38
│   ├─ pending_claims: 2  ← YOUR CLAIMS HERE
│   ├─ approved_claims: 30
│   ├─ high_risk_claims: 5
│   ├─ total_users: 5
│   └─ average_fraud_score: 42.5
│
└─ GET /api/admin/claims?_t=<timestamp>
    Returns all 38 claims with AI analysis
```

**Note:** `?_t=<timestamp>` prevents browser caching and forces fresh data!

### **Step 2: Admin Views Claims List**
**Location:** `/admin/claims` (AdminClaimsPage.tsx)

```typescript
Shows table with:
├─ Claim ID
├─ Customer Name
├─ Type (Health/Motor/Property)
├─ Amount
├─ Status Badge (Pending/Approved/Rejected)
├─ Risk Level (LOW/MEDIUM/HIGH)
├─ Fraud Score (0-100)
└─ Actions (Approve/Reject/View)

Filters available:
├─ Status (all/pending/approved/rejected)
├─ Risk Level (all/low/medium/high)
└─ Search by claim ID, policy, description
```

### **Step 3: Admin Clicks Approve**
**Location:** AdminClaimsPage.tsx → `handleApprove()`

```typescript
1. Show approval modal
2. Admin can add:
   ├─ Approved Amount (optional)
   └─ Admin Notes (optional)
3. Click "Approve Claim"

↓

Frontend → PUT /api/admin/claims/<claim_id>/status
Body: {
  status: 'approved',
  approved_amount: 25000,
  admin_notes: 'Claim approved after review'
}
```

### **Step 4: Backend Updates Claim**
**Location:** `routes/admin.py` → `update_claim_status()`

```python
Backend processes:
1. ✅ Validates admin role
2. ✅ Finds claim by _id (MongoDB ObjectId)
3. ✅ Updates MongoDB document:
   {
     'status': 'approved',
     'approved_at': datetime.utcnow(),
     'approved_amount': 25000,
     'admin_notes': 'Claim approved after review',
     'updated_at': datetime.utcnow()
   }
4. ✅ Returns updated claim
```

### **Step 5: Frontend Auto-Refreshes**
**Location:** AdminClaimsPage.tsx

```typescript
After successful approval:
1. Shows success toast
2. Closes modal
3. Calls loadClaims() → Fresh data from backend
4. Updated claim shows as "Approved" ✅
5. Pending count decreases: 2 → 1
```

### **Step 6: Dashboard Updates**
**Location:** AdminDashboard.tsx

```typescript
When admin navigates back:
├─ Dashboard has useEffect listening for location.state.refresh
├─ Automatically calls loadDashboardData()
├─ Fetches fresh analytics with ?_t=<timestamp>
└─ Cards update:
    ├─ Pending: 2 → 1 ✅
    ├─ Approved: 30 → 31 ✅
    └─ Total Claims: 38 (unchanged)
```

---

## 🔄 **DATA FLOW DIAGRAM**

```
CUSTOMER SIDE:
┌─────────────────┐
│ Submit Claim    │
│ (with docs)     │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Flask Backend   │
│ /api/claims/    │
│ create          │
└────────┬────────┘
         │
         ├──→ [Save Documents]
         │
         ├──→ [Google Gemini AI] ← Document Analysis
         │     ├─ Extract data
         │     ├─ Validate narrative
         │     └─ Check tampering
         │
         ├──→ [Fraud Detector] ← Rule-Based Scoring
         │     ├─ Amount risk
         │     ├─ User history
         │     ├─ Document flags
         │     ├─ Timing patterns
         │     └─ Calculate score
         │
         ├──→ [MongoDB]
         │     └─ Save complete claim
         │
         └──→ [Response to Frontend]
               └─ Claim created + AI analysis

ADMIN SIDE:
┌─────────────────┐
│ Admin Dashboard │ ← GET /api/admin/analytics?_t=...
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ View Claims     │ ← GET /api/admin/claims?_t=...
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Approve/Reject  │ → PUT /api/admin/claims/<id>/status
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ MongoDB Update  │ ← Update status, timestamp
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Frontend Reload │ ← Fresh data with ?_t=...
└─────────────────┘
```

---

## 🔑 **KEY UPDATE MECHANISMS**

### **1. Timestamp Query Parameters**
Prevents browser caching:
```typescript
// All GET requests include timestamp
GET /api/claims?_t=1730703234567
GET /api/admin/analytics?_t=1730703234568
GET /api/admin/claims?_t=1730703234569
```

### **2. Navigation State Refresh**
Triggers reload on navigation:
```typescript
// After action, navigate with refresh flag
navigate('/admin/dashboard', { 
  state: { refresh: true } 
});

// Destination page listens
useEffect(() => {
  if (location.state?.refresh) {
    loadData();  // Fresh API call
  }
}, [location]);
```

### **3. Manual Reload After Actions**
Direct API call after approve/reject:
```typescript
const handleApprove = async () => {
  await adminService.approveClaim(...);
  await loadClaims();  // ← Immediate refresh
};
```

---

## 🚨 **CRITICAL FIXES APPLIED**

### **Fix #1: User ID Mismatch**
**Problem:** Backend used `current_user.get('user_id')` which returned None
**Solution:** Changed to `str(current_user['_id'])`
```python
# ❌ Before
user_id = current_user.get('user_id')  # None!

# ✅ After  
user_id = str(current_user['_id'])  # Actual MongoDB ObjectId
```

### **Fix #2: Claim Status Update 404**
**Problem:** Backend searched by `claim_id` field, frontend sent `_id`
**Solution:** Try `_id` first (ObjectId), fallback to `claim_id`
```python
# Try MongoDB ObjectId first
try:
    result = db.claims.update_one(
        {'_id': ObjectId(claim_id)},  # ← This works now!
        {'$set': update_doc}
    )
except Exception:
    # Fallback to claim_id field
    result = db.claims.update_one(
        {'claim_id': claim_id},
        {'$set': update_doc}
    )
```

### **Fix #3: Dashboard Not Updating**
**Problem:** Browser cached GET requests
**Solution:** Added timestamp to all analytics/claims endpoints
```typescript
// ❌ Before
const response = await apiClient.get('/api/admin/analytics');

// ✅ After
const response = await apiClient.get(
  `/api/admin/analytics?_t=${Date.now()}`
);
```

### **Fix #4: Next Button Not Working**
**Problem:** Form validated ALL fields on step 1
**Solution:** Step-by-step validation only for current step
```typescript
// Now validates only current step
const handleNext = async () => {
  const isValid = await validateStep();  // Only current step!
  if (isValid) {
    setCurrentStep(currentStep + 1);
  }
};
```

---

## 📈 **ANALYTICS CALCULATION**

Backend calculates in real-time from MongoDB:
```python
# Real-time counting
total_claims = len(all_claims)
pending_claims = sum(1 for c in all_claims if c['status'] == 'pending')
approved_claims = sum(1 for c in all_claims if c['status'] == 'approved')
high_risk_claims = sum(1 for c in all_claims 
                       if c['ai_analysis']['fraud_score'] > 70)

# Average fraud score
fraud_scores = [c['ai_analysis']['fraud_score'] 
                for c in all_claims 
                if c['ai_analysis'].get('fraud_score')]
average_fraud_score = sum(fraud_scores) / len(fraud_scores)
```

**No caching, no delays - always live data!**

---

## ✅ **VERIFICATION CHECKLIST**

### **When Claim is Submitted:**
- [x] Documents uploaded to `uploads/` folder
- [x] Google Gemini AI analyzes first document
- [x] Fraud score calculated (0-100)
- [x] Risk level assigned (LOW/MEDIUM/HIGH)
- [x] Claim saved to MongoDB with AI analysis
- [x] Customer sees claim in "My Claims"

### **When Admin Approves:**
- [x] PUT request to `/api/admin/claims/<id>/status`
- [x] MongoDB document updated with new status
- [x] `approved_at` timestamp set
- [x] Claims list automatically refreshes
- [x] Approved claim shows green "Approved" badge
- [x] Dashboard pending count decreases

### **When Dashboard Loads:**
- [x] Fresh analytics fetched with timestamp
- [x] All counts accurate (pending, approved, rejected)
- [x] High risk claims counted correctly
- [x] Recent claims list shows latest 5
- [x] No cached data displayed

---

## 🎯 **TESTING STEPS**

### **Test 1: Submit Claim**
1. Login as customer
2. Go to "New Claim"
3. Fill all 4 steps
4. Submit with documents
5. **Expected:** See claim in "My Claims" with AI analysis

### **Test 2: View AI Analysis**
1. Click on submitted claim
2. **Expected:** See:
   - Fraud Score (0-100)
   - Risk Level badge
   - AI extracted data
   - Document analysis
   - Status: Pending/Approved/Rejected

### **Test 3: Admin Approval**
1. Logout, login as admin@claimai.com
2. Go to Dashboard
3. **Expected:** Pending count = 2
4. Go to "Claims"
5. Click "Approve" on a claim
6. **Expected:** 
   - Claim updates to "Approved" immediately
   - Dashboard pending count: 2 → 1

### **Test 4: Data Refresh**
1. After approving, go back to Dashboard
2. **Expected:** Stats updated automatically
3. Refresh browser (Ctrl+Shift+R)
4. **Expected:** Same correct counts (no cache)

---

## 🔧 **TROUBLESHOOTING**

### **If counts don't update:**
1. Check browser console for errors
2. Verify backend is running (Flask on port 5000)
3. Clear browser cache (Ctrl+Shift+R)
4. Check network tab - look for `?_t=` timestamps

### **If approve fails with 404:**
1. Check claim `_id` in MongoDB
2. Verify backend logs for errors
3. Ensure admin role is correct
4. Backend will try both `_id` and `claim_id` fields

### **If AI analysis missing:**
1. Check `GEMINI_API_KEY` in .env
2. Verify documents uploaded successfully
3. Check Flask logs for AI errors
4. Gemini may timeout - check network

---

## 📝 **SUMMARY**

**The system works as follows:**

1. **Customer submits claim** → Documents uploaded
2. **Google Gemini AI** → Analyzes documents (NOT XGBoost!)
3. **Fraud Detector** → Rule-based scoring (0-100)
4. **MongoDB** → Stores complete claim with AI analysis
5. **Admin views** → Real-time analytics with fresh data
6. **Admin approves** → Updates status immediately
7. **Frontend refreshes** → Timestamp prevents cache
8. **Dashboard updates** → Live counts always accurate

**No ML training needed - it's all rule-based + Gemini AI!**

---

Generated on: November 4, 2025
Last Updated: After comprehensive system review
Status: ✅ ALL SYSTEMS OPERATIONAL
