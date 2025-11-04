# Fix Node.js Version Issue

Your Node.js version (20.17.0) is slightly outdated. You have **2 options**:

## ✅ Option 1: Update Node.js (RECOMMENDED)

1. Download Node.js LTS from: https://nodejs.org/
2. Install it (will update to 22.x LTS)
3. Close and reopen your terminal
4. Verify: `node --version` (should show 22.x or 20.19+)
5. Run: `npm run dev`

---

## ⚡ Option 2: Use Compatible Vite Version (QUICK FIX)

**I've already downgraded Vite to v5.4.11 in `package.json`**

Just run these commands in PowerShell:

```powershell
# Navigate to frontend folder
cd "C:\Users\Parthiv Vanapalli\Desktop\ClaimLens 2 4-11-2025(2.50 am)\ClaimLens-main\claimlens-frontend"

# Clean install
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install

# Start dev server
npm run dev
```

---

## 🧪 After Server Starts

Once you see:
```
VITE ready in XXX ms
➜  Local:   http://localhost:3000/
```

**Test Phase 2:**

1. **Open Browser:** http://localhost:3000
   - ✅ Should redirect to `/login`

2. **Test Login Page:**
   - ✅ See login form with email/password fields
   - ✅ Try submitting empty → should show validation errors
   - ✅ Enter invalid email → should show error
   - ✅ Click "Sign up here" → should go to `/register`

3. **Test Register Page:**
   - ✅ See registration form
   - ✅ Try weak password → should show "Weak" indicator
   - ✅ Enter strong password → should show "Strong" with green
   - ✅ Mismatched passwords → should show error
   - ✅ Click "Sign in here" → should go back to `/login`

4. **Test Protected Routes:**
   - ✅ Try accessing `http://localhost:3000/customer/dashboard` without login
   - ✅ Should redirect to login page

---

## 🔌 Backend Integration Test (Optional)

**You'll need Flask backend running for full test:**

```powershell
# In a NEW terminal, start backend
cd "C:\Users\Parthiv Vanapalli\Desktop\ClaimLens 2 4-11-2025(2.50 am)\ClaimLens-main"
conda activate claimlens
python app.py
```

Then test:
1. Register a new user on frontend
2. Login with those credentials
3. Should redirect to customer dashboard
4. Check browser console → JWT token should be stored

---

## 📊 Phase 2 Checklist

- ✅ TypeScript types defined (`src/types/index.ts`)
- ✅ API client with JWT interceptors (`src/services/api.client.ts`)
- ✅ Auth service with token management (`src/services/auth.service.ts`)
- ✅ Claims service (`src/services/claims.service.ts`)
- ✅ Admin service (`src/services/admin.service.ts`)
- ✅ Protected route component (`src/components/ProtectedRoute.tsx`)
- ✅ Login page with validation (`src/pages/auth/LoginPage.tsx`)
- ✅ Register page with password strength (`src/pages/auth/RegisterPage.tsx`)
- ✅ React Router setup (`src/App.tsx`)
- ⏳ **Testing authentication flow** ← YOU ARE HERE

---

## ➡️ After Phase 2 Testing

Once you confirm everything works, we'll move to:

### **Phase 3: Core UI Components (20+ components)**
- Layout (Sidebar, Header, AppLayout)
- Forms (Input, Select, FileUpload)
- Data Display (Badge, Card, DataTable, RiskScore)
- Feedback (Modal, Skeleton, EmptyState)

Let me know when Phase 2 testing is complete! 🚀
