# 📋 ClaimLens Frontend - Quick Reference

## 🚀 Quick Start

```powershell
# Navigate to frontend
cd "C:\Users\Parthiv Vanapalli\Desktop\ClaimLens 2 4-11-2025(2.50 am)\ClaimLens-main\claimlens-frontend"

# Install dependencies (run once)
.\install-dependencies.ps1

# Start development server
npm run dev
# Visit: http://localhost:3000
```

---

## 📂 Project Structure

```
src/
├── components/      # Reusable UI components
│   ├── ui/         # Base components
│   ├── layout/     # Sidebar, Header
│   ├── forms/      # Form components
│   └── shared/     # Shared components
├── pages/          # Route pages
│   ├── auth/       # Login, Register
│   ├── customer/   # Customer pages
│   └── admin/      # Admin pages
├── services/       # API integration
├── hooks/          # Custom React hooks
├── types/          # TypeScript interfaces
├── utils/          # Helper functions
└── config/         # Configuration
```

---

## 🎨 Custom Tailwind Classes

### Buttons
```jsx
<button className="btn-primary">Primary</button>
<button className="btn-secondary">Secondary</button>
<button className="btn-danger">Danger</button>
```

### Cards
```jsx
<div className="card">
  <h2>Title</h2>
  <p>Content</p>
</div>
```

### Inputs
```jsx
<input className="input-field" placeholder="Enter text" />
```

### Badges
```jsx
<span className="badge badge-pending">Pending</span>
<span className="badge badge-approved">Approved</span>
<span className="badge badge-rejected">Rejected</span>
<span className="badge badge-review">Under Review</span>
```

### Risk Colors
```jsx
<div className="bg-risk-low text-white">Low Risk</div>
<div className="bg-risk-medium text-white">Medium Risk</div>
<div className="bg-risk-high text-white">High Risk</div>
```

---

## 🎨 Color Palette

```javascript
primary:      '#3B82F6'  // Blue
success:      '#10B981'  // Green
warning:      '#F59E0B'  // Amber
error:        '#EF4444'  // Red
risk-low:     '#10B981'  // Green
risk-medium:  '#F59E0B'  // Orange
risk-high:    '#EF4444'  // Red
```

Usage:
```jsx
<div className="bg-primary text-white">Primary Background</div>
<span className="text-success">Success Text</span>
<button className="hover:bg-warning">Warning Hover</button>
```

---

## 📦 Path Aliases

```typescript
// Instead of: '../../../components/ui/Button'
import { Button } from '@/components/ui/Button';

// Instead of: '../../services/auth.service'
import { authService } from '@/services/auth.service';

// Instead of: '../types'
import type { User, Claim } from '@/types';
```

---

## 🌐 Environment Variables

### Development (`.env.development`)
```bash
VITE_API_URL=http://localhost:5000
```

### Production (`.env.production`)
```bash
VITE_API_URL=https://api.claimlens.com
```

### Usage in Code
```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

---

## 📜 npm Scripts

```bash
npm run dev      # Start dev server (http://localhost:3000)
npm run build    # Build for production (output: dist/)
npm run preview  # Preview production build
npm run lint     # Lint code with ESLint
```

---

## 🔐 Authentication Pattern (Phase 2)

### Login Flow
```typescript
import { authService } from '@/services/auth.service';

// Login
const { token, user } = await authService.login(email, password);
// Token automatically stored in localStorage

// Check authentication
if (authService.isAuthenticated()) {
  // User is logged in
}

// Logout
authService.logout();
// Token automatically removed
```

### Protected Routes
```tsx
import { ProtectedRoute } from '@/components/ProtectedRoute';

<Route path="/customer/*" element={
  <ProtectedRoute requiredRole="customer">
    <CustomerLayout />
  </ProtectedRoute>
} />
```

---

## 🔌 API Integration Pattern (Phase 2)

### Making API Calls
```typescript
import { apiClient } from '@/services/api.client';

// JWT token automatically added to all requests
const response = await apiClient.get('/api/claims');
const data = response.data;
```

### Service Functions
```typescript
// src/services/claims.service.ts
export const claimsService = {
  createClaim: async (formData: FormData) => {
    const response = await apiClient.post('/api/claims/create', formData);
    return response.data;
  },
  
  getUserClaims: async () => {
    const response = await apiClient.get('/api/claims');
    return response.data;
  },
};
```

---

## 📋 TypeScript Interfaces (Phase 2)

### User
```typescript
interface User {
  _id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
  phone?: string;
  is_active: boolean;
  created_at: string;
}
```

### Claim
```typescript
interface Claim {
  _id: string;
  claim_id: string;
  user_id: string;
  policy_number: string;
  claim_type: 'Health' | 'Motor' | 'Property';
  description: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected' | 'under_review';
  documents: string[];
  ai_analysis: AIAnalysis;
  created_at: string;
  updated_at: string;
}
```

### AI Analysis
```typescript
interface AIAnalysis {
  fraud_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  risk_factors: string[];
  extracted_data: ExtractedData;
  recommendation: string;
  requires_manual_review: boolean;
}
```

---

## 🎯 Common Tasks

### Create a New Component
```typescript
// src/components/ui/Button.tsx
interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
}) => {
  const className = `btn-${variant}${disabled ? ' opacity-50 cursor-not-allowed' : ''}`;
  
  return (
    <button 
      className={className}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};
```

### Create a New Page
```typescript
// src/pages/customer/DashboardPage.tsx
import { useEffect, useState } from 'react';
import { claimsService } from '@/services/claims.service';
import type { Claim } from '@/types';

export const DashboardPage = () => {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchClaims = async () => {
      try {
        const data = await claimsService.getUserClaims();
        setClaims(data);
      } catch (error) {
        console.error('Failed to fetch claims:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchClaims();
  }, []);
  
  if (loading) return <div>Loading...</div>;
  
  return (
    <div>
      <h1>Dashboard</h1>
      {/* Component content */}
    </div>
  );
};
```

### Add a New Route
```typescript
// src/App.tsx
import { DashboardPage } from '@/pages/customer/DashboardPage';

<Route path="/customer/dashboard" element={
  <ProtectedRoute requiredRole="customer">
    <DashboardPage />
  </ProtectedRoute>
} />
```

---

## 🐛 Troubleshooting

### Dependencies won't install
```bash
rm -rf node_modules package-lock.json
npm install
```

### Tailwind CSS not working
1. Verify `tailwind.config.js` exists
2. Check `src/index.css` has `@tailwind` directives
3. Restart dev server

### TypeScript path aliases not working
1. Check `vite.config.ts` and `tsconfig.app.json`
2. Restart VS Code: `Ctrl+Shift+P` → "Reload Window"
3. Restart TS Server: `Ctrl+Shift+P` → "TypeScript: Restart TS Server"

### Port 3000 already in use
```typescript
// vite.config.ts
export default defineConfig({
  server: {
    port: 3001, // Change to any available port
  },
});
```

---

## 📚 Documentation Files

| File | Description |
|------|-------------|
| `README.md` | Main project documentation |
| `SETUP_GUIDE.md` | Detailed setup instructions |
| `PHASE1_COMPLETE.md` | Phase 1 summary |
| `FRONTEND_STATUS.md` | Current status overview |
| `FRONTEND_ROADMAP.md` | Visual progress tracker |
| `FRONTEND_IMPLEMENTATION_PLAN.md` | Complete 6-phase plan |

---

## 🎯 Phase Status

```
✅ Phase 1: Project Setup       - COMPLETE
⏳ Phase 2: Authentication       - PENDING
⏳ Phase 3: UI Components        - PENDING
⏳ Phase 4: Customer Features    - PENDING
⏳ Phase 5: Admin Features       - PENDING
⏳ Phase 6: Polish & Deploy      - PENDING
```

---

## 📞 Quick Links

- **Backend API**: http://localhost:5000
- **Frontend Dev**: http://localhost:3000
- **Backend Docs**: `../BACKEND_ARCHITECTURE.md`
- **API Endpoints**: `../API_DOCS.md`
- **Frontend Specs**: `../FRONTEND_DEVELOPMENT_PROMPT.md`

---

**Last Updated**: November 4, 2025  
**Version**: 1.0.0  
**Phase**: 1 of 6 Complete ✅
