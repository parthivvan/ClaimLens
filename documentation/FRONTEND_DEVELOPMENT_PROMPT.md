# Frontend Development Prompt for ClaimLens Insurance Platform

## 🎯 Project Overview

Create a **professional, production-ready React.js frontend** for ClaimLens, an AI-powered insurance claim automation system. The frontend must integrate seamlessly with the existing Flask backend API and deliver an enterprise-grade user experience with modern UI/UX patterns.

---

## � Quick Start - Project Setup

### **1. Initialize Vite + React + TypeScript Project**

```bash
# Create new Vite project
npm create vite@latest claimlens-frontend -- --template react-ts

cd claimlens-frontend
npm install
```

### **2. Install Required Dependencies**

```bash
# Core dependencies
npm install react-router-dom axios jwt-decode

# State management
npm install zustand
# OR
npm install @tanstack/react-query

# UI & Styling
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# shadcn/ui (component library)
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-select @radix-ui/react-tabs
npm install class-variance-authority clsx tailwind-merge

# Form handling
npm install react-hook-form @hookform/resolvers zod

# Charts
npm install recharts

# File upload
npm install react-dropzone

# Notifications
npm install react-hot-toast
# OR
npm install sonner

# Icons
npm install lucide-react

# Dev dependencies
npm install -D @types/node
```

### **3. Configure Tailwind CSS**

```javascript
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#3B82F6',
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
        'risk-low': '#10B981',
        'risk-medium': '#F59E0B',
        'risk-high': '#EF4444',
      },
    },
  },
  plugins: [],
}
```

```css
/* src/index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

### **4. Project Structure**

```
claimlens-frontend/
├── public/
├── src/
│   ├── assets/              # Images, fonts
│   ├── components/          # Reusable components
│   │   ├── ui/             # shadcn/ui components
│   │   ├── layout/         # Layout components
│   │   ├── forms/          # Form components
│   │   └── shared/         # Shared components
│   ├── pages/              # Route pages
│   │   ├── auth/           # Login, Register
│   │   ├── customer/       # Customer pages
│   │   └── admin/          # Admin pages
│   ├── services/           # API services
│   │   ├── api.client.ts   # Axios instance
│   │   ├── auth.service.ts # Auth functions
│   │   ├── claims.service.ts
│   │   └── admin.service.ts
│   ├── hooks/              # Custom hooks
│   ├── types/              # TypeScript types
│   ├── utils/              # Helper functions
│   ├── config/             # Configuration files
│   ├── App.tsx             # Main app component
│   ├── main.tsx            # Entry point
│   └── index.css           # Global styles
├── .env.development
├── .env.production
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
└── package.json
```

### **5. Environment Variables Setup**

```bash
# .env.development
VITE_API_URL=http://localhost:5000

# .env.production
VITE_API_URL=https://api.claimlens.com
```

---

## �📋 Technical Requirements

### **Tech Stack** (REQUIRED)
- **Framework**: React 18+ with Vite (MANDATORY)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS (MANDATORY) + shadcn/ui components
- **Authentication**: JWT (MANDATORY) - stored in localStorage with secure implementation
- **State Management**: Zustand or TanStack Query (React Query)
- **Form Handling**: React Hook Form + Zod validation
- **HTTP Client**: Axios with interceptors
- **Charts**: Recharts or Chart.js
- **File Upload**: react-dropzone
- **Notifications**: react-hot-toast or sonner
- **Icons**: Lucide React or Heroicons
- **Routing**: React Router v6

### **Code Quality Standards**
- TypeScript interfaces for all API responses
- Reusable component architecture
- Custom hooks for business logic
- Error boundary components
- Loading states and skeletons
- Responsive design (mobile-first)
- Accessibility (WCAG 2.1 AA)
- Code splitting and lazy loading

---

## 🏗️ Application Architecture

### **1. User Roles & Access Control**

#### **Customer Role**
- Register/Login
- Create new claims with document upload
- View own claims history
- Track claim status
- View AI analysis results
- Receive status notifications

#### **Admin Role**
- View all claims (filterable, searchable)
- Approve/Reject/Review claims
- View detailed AI fraud analysis
- Access analytics dashboard
- Manage users
- Override AI decisions

### **2. Routing Structure** (React Router v6)

```javascript
// Public Routes
/ (landing page - public)
/login
/register

// Protected Routes (require JWT token)
/dashboard (role-based redirect on mount)

// Customer Routes (protected)
/customer/dashboard
/customer/claims/new
/customer/claims/:id
/customer/profile

// Admin Routes (protected + role check)
/admin/dashboard
/admin/claims
/admin/claims/:id
/admin/analytics
/admin/users
/admin/settings
```

**Routing Implementation**:
- Use React Router v6
- Implement `<ProtectedRoute>` wrapper component
- Check JWT token validity on protected routes
- Redirect to `/login` if no valid token
- Role-based route guards for admin routes

---

## 🎨 UI/UX Design Requirements

### **Design System**
- **Color Palette**:
  - Primary: Professional blue (#3B82F6)
  - Success: Green (#10B981)
  - Warning: Amber (#F59E0B)
  - Error: Red (#EF4444)
  - Risk Levels: 
    - LOW: Green (#10B981)
    - MEDIUM: Orange (#F59E0B)
    - HIGH: Red (#EF4444)

- **Typography**:
  - Headings: Inter or Poppins (bold)
  - Body: Inter or system fonts
  - Monospace: Fira Code (for IDs, codes)

- **Layout**:
  - Sidebar navigation (collapsible on mobile)
  - Top navigation bar with user profile
  - Breadcrumbs for deep navigation
  - Responsive grid system

### **Component Library Requirements**

#### **Core Components to Build**:

1. **Authentication**
   - Login form with validation
   - Registration form (multi-step optional)
   - Password strength indicator
   - "Remember me" functionality
   - Logout confirmation modal

2. **Dashboard Cards**
   - Stat cards with icons (total claims, pending, approved, rejected)
   - Trend indicators (up/down arrows)
   - Loading skeletons
   - Empty states

3. **Claim Components**
   - Claim creation wizard (multi-step form):
     - Step 1: Policy details
     - Step 2: Claim information
     - Step 3: Document upload (drag & drop)
     - Step 4: Review & submit
   - Claim card (list view)
   - Claim detail view with:
     - Status timeline
     - Document viewer/download
     - AI analysis section (collapsible)
     - Fraud score visualization
     - Risk factors list
     - Admin actions (approve/reject)

4. **Data Tables**
   - Sortable columns
   - Pagination
   - Search/filter
   - Row selection
   - Export to CSV
   - Loading states

5. **Charts & Analytics**
   - Line chart: Claims over time
   - Pie chart: Fraud distribution
   - Bar chart: Claims by type
   - KPI cards with sparklines

6. **File Upload**
   - Drag & drop zone
   - Multi-file support (max 5)
   - File preview (images)
   - Progress bars
   - File size validation (10MB max)
   - File type validation (png, jpg, jpeg, pdf, tiff)
   - Remove file button

7. **Notifications**
   - Toast notifications for actions
   - Success/error/info variants
   - Auto-dismiss with progress bar

8. **Modals & Dialogs**
   - Confirmation dialogs
   - Form modals
   - Full-screen document viewer

9. **Status Badges**
   - Pending (yellow)
   - Approved (green)
   - Rejected (red)
   - Under Review (orange)

10. **Risk Score Display**
    - Circular progress indicator (0-100)
    - Color-coded by risk level
    - Risk factors list with icons

---

## 🔌 API Integration Requirements

### **Base Configuration**

```typescript
// src/config/api.ts
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// API endpoints
const ENDPOINTS = {
  auth: {
    register: '/api/auth/register',
    login: '/api/auth/login',
    verify: '/api/auth/verify',
  },
  claims: {
    create: '/api/claims/create',
  },
  admin: {
    claims: '/api/admin/claims',
    claimById: (id: string) => `/api/admin/claims/${id}`,
    updateStatus: (id: string) => `/api/admin/claims/${id}/status`,
    analytics: '/api/admin/analytics',
    users: '/api/admin/users',
  },
  health: '/health',
};
```

### **JWT Authentication Flow** (REQUIRED IMPLEMENTATION)

#### **1. Login Flow**:
```typescript
// src/services/auth.service.ts
import { apiClient } from './api.client';
import { jwtDecode } from 'jwt-decode';

interface LoginResponse {
  token: string;
  user: User;
}

export const authService = {
  login: async (email: string, password: string) => {
    const response = await apiClient.post<LoginResponse>('/api/auth/login', {
      email,
      password,
    });
    
    const { token, user } = response.data;
    
    // Store JWT token in localStorage
    localStorage.setItem('jwt_token', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    return { token, user };
  },
  
  logout: () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user');
  },
  
  getToken: () => {
    return localStorage.getItem('jwt_token');
  },
  
  getUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
  
  isAuthenticated: () => {
    const token = authService.getToken();
    if (!token) return false;
    
    try {
      const decoded: any = jwtDecode(token);
      // Check if token is expired
      return decoded.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  },
};
```

#### **2. Token Management & Auto-Redirect**:
- Store JWT in `localStorage` with key `jwt_token`
- Add token to **every API request** via Axios interceptor
- Check token expiry on protected route access
- Auto-redirect to `/login` on 401 responses
- Clear token and redirect on logout

#### **3. Protected Routes Implementation**:
```typescript
// src/components/ProtectedRoute.tsx
import { Navigate } from 'react-router-dom';
import { authService } from '../services/auth.service';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'customer' | 'admin';
}

export const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const isAuthenticated = authService.isAuthenticated();
  const user = authService.getUser();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return <>{children}</>;
};
```

#### **4. Usage in Routes**:
```typescript
// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Customer Routes */}
        <Route
          path="/customer/*"
          element={
            <ProtectedRoute requiredRole="customer">
              <CustomerLayout />
            </ProtectedRoute>
          }
        />
        
        {/* Admin Routes */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
```

### **API Request/Response Handling**

#### **Axios Instance with JWT Interceptor**:
```typescript
// src/services/api.client.ts
import axios from 'axios';
import { authService } from './auth.service';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add JWT token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = authService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle 401 errors (token expired)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      authService.logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

#### **Example API Service Functions**:
```typescript
// src/services/claims.service.ts
import { apiClient } from './api.client';
import type { Claim, CreateClaimData } from '../types';

export const claimsService = {
  createClaim: async (formData: FormData) => {
    const response = await apiClient.post<{ claim: Claim }>(
      '/api/claims/create',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },
  
  getUserClaims: async () => {
    const response = await apiClient.get<Claim[]>('/api/claims');
    return response.data;
  },
};

// src/services/admin.service.ts
export const adminService = {
  getAllClaims: async () => {
    const response = await apiClient.get<Claim[]>('/api/admin/claims');
    return response.data;
  },
  
  updateClaimStatus: async (claimId: string, status: string) => {
    const response = await apiClient.put(
      `/api/admin/claims/${claimId}/status`,
      { status }
    );
    return response.data;
  },
  
  getAnalytics: async () => {
    const response = await apiClient.get<Analytics>('/api/admin/analytics');
    return response.data;
  },
};
```

#### **TypeScript Interfaces**:

```typescript
// Auth
interface User {
  _id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
  phone?: string;
  is_active: boolean;
  created_at: string;
}

interface LoginResponse {
  token: string;
  user: User;
}

// Claims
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
  admin_notes?: string;
  rejection_reason?: string;
  approved_amount?: number;
  created_at: string;
  updated_at: string;
  approved_at?: string;
}

interface AIAnalysis {
  fraud_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  risk_factors: string[];
  extracted_data: ExtractedData;
  narrative_validation?: NarrativeValidation;
  tampering_check?: TamperingCheck;
  recommendation: string;
  requires_manual_review: boolean;
  processed: boolean;
}

interface ExtractedData {
  document_type: string;
  policy_number?: string;
  claim_amount: number;
  date_of_service?: string;
  provider_name: string;
  patient_name?: string;
  diagnosis?: string;
  items: string[];
  total_amount: number;
  currency: string;
  red_flags: string[];
  missing_information: string[];
  document_quality: 'clear' | 'blurry' | 'damaged' | 'unclear';
  confidence_score: number;
}

interface NarrativeValidation {
  consistency_score: number;
  inconsistencies: string[];
  verification_status: 'consistent' | 'inconsistent' | 'needs_review';
  concerns: string[];
}

interface TamperingCheck {
  tampering_detected: boolean;
  confidence: number;
  suspicious_areas: string[];
  authenticity_score: number;
}

// Analytics
interface Analytics {
  claims_over_time: ClaimTrend[];
  fraud_distribution: {
    low: number;
    medium: number;
    high: number;
  };
  average_processing_time_hours: number;
  total_claims_amount: number;
  claims_processed: number;
}

interface ClaimTrend {
  _id: string; // date
  count: number;
  total_amount: number;
}
```

---

## 📱 Feature-Specific Requirements

### **1. Customer Dashboard**

**Requirements**:
- **Stats Overview**:
  - Total claims submitted
  - Pending claims count
  - Approved claims count
  - Total approved amount
  
- **Recent Claims Table**:
  - Columns: Claim ID, Type, Amount, Status, Date
  - Click row to view details
  - Status badge with color coding
  - Pagination (10 per page)
  
- **Quick Actions**:
  - "New Claim" button (prominent)
  - Filter by status
  - Search by claim ID or policy number

- **Empty State**:
  - Show when no claims exist
  - CTA to create first claim

### **2. Create Claim Flow**

**Multi-Step Form**:

**Step 1: Policy Information**
- Policy number input (validation: min 5 chars)
- Claim type dropdown (Health/Motor/Property)
- Next button (disabled until valid)

**Step 2: Claim Details**
- Description textarea (10-2000 chars)
- Character counter
- Estimated amount input (optional, for user reference)
- Next button

**Step 3: Document Upload**
- Drag & drop zone
- Click to browse
- Show selected files with preview
- Remove file button
- Validation messages:
  - Min 1 file required
  - Max 5 files
  - Max 10MB per file
  - Allowed types only
- Next button

**Step 4: Review & Submit**
- Show all entered data
- List uploaded files
- Edit buttons (go back to specific step)
- Submit button with loading state
- Success modal on submission
- Redirect to claim details page

**Error Handling**:
- Show validation errors inline
- Network error toast
- 400 errors: Show field-specific errors
- 500 errors: Show generic error with retry button

### **3. Claim Details Page**

**Layout**:

**Header Section**:
- Claim ID (large, copyable)
- Status badge
- Action buttons (admin only):
  - Approve
  - Reject
  - Request Review

**Tabs**:

**Tab 1: Overview**
- Policy number
- Claim type
- Amount
- Description
- Created date
- Updated date
- Approved date (if applicable)

**Tab 2: Documents**
- Grid of uploaded documents
- Click to open in modal viewer
- Download button
- Image preview for images
- PDF icon for PDFs

**Tab 3: AI Analysis** (expandable sections)
- **Fraud Score**: 
  - Circular progress (0-100)
  - Risk level badge
  - Recommendation text
  
- **Risk Factors**:
  - List with icons
  - Empty state if none
  
- **Extracted Data**:
  - Document type
  - Provider name
  - Claim amount
  - Confidence score
  - All other fields in card layout
  
- **Narrative Validation**:
  - Consistency score
  - Verification status
  - Inconsistencies list (if any)
  
- **Tampering Check**:
  - Tampering detected (yes/no with icon)
  - Authenticity score
  - Suspicious areas (if any)

**Tab 4: History** (future enhancement)
- Status change timeline
- Admin actions log

### **4. Admin Dashboard**

**Layout**:

**Top Row KPIs** (4 cards):
1. Total Claims (with trend ↑↓)
2. Pending Review (count + %)
3. Fraud Score Avg
4. Processing Time (hours)

**Charts Section**:
1. **Claims Over Time** (Line chart):
   - Last 30 days
   - Toggle: Count vs Amount
   
2. **Fraud Distribution** (Donut/Pie chart):
   - Low/Medium/High
   - Click to filter table
   
3. **Claims by Type** (Bar chart):
   - Health/Motor/Property

**Recent Claims Table**:
- Columns: Claim ID, User, Type, Amount, Status, Risk Level, Date, Actions
- Sortable columns
- Filters:
  - Status dropdown
  - Risk level dropdown
  - Date range picker
- Search by claim ID or user email
- Quick actions dropdown per row:
  - View details
  - Approve
  - Reject

### **5. Admin Claims Management**

**All Claims Table**:
- Same as dashboard table but full-featured
- Bulk actions (select multiple):
  - Approve selected
  - Export to CSV
- Advanced filters:
  - Amount range
  - Claim type
  - User email
  - Date range
  - Has red flags

**Claim Detail Page (Admin View)**:
- Same as customer view PLUS:
- **Admin Actions Panel**:
  - Status dropdown
  - Approve button (shows amount input)
  - Reject button (shows reason textarea)
  - Request more info button
  - Admin notes textarea (saved on blur)
  
- **User Information Card**:
  - Name, email, phone
  - Claim history link
  - User since date

### **6. Analytics Page (Admin Only)**

**Full Dashboard**:
- All KPIs from dashboard
- Larger charts
- **Additional Analytics**:
  - Top 10 users by claim count
  - Average claim amount by type
  - Approval rate over time
  - Fraud detection accuracy (future)
  
- **Export Options**:
  - Export charts as PNG
  - Export data as CSV
  - Date range selector

### **7. Users Management Page (Admin Only)**

**Users Table**:
- Columns: Name, Email, Role, Claims Count, Status, Joined Date, Actions
- Search by name/email
- Filter by role
- Sort by join date or claims count

**Actions**:
- View user profile
- Deactivate/Activate user
- View user's claims

---

## 🎨 UI Components Specification

### **Component Library to Use**
- **shadcn/ui** (recommended) OR **Headless UI**
- **Tailwind CSS** for styling

### **Key Components Needed**:

1. **Layout Components**:
   - `<AppLayout>` - Main layout with sidebar
   - `<Sidebar>` - Navigation sidebar (collapsible)
   - `<Header>` - Top bar with user menu
   - `<Breadcrumbs>`
   - `<PageHeader>` - Page title + actions

2. **Data Display**:
   - `<DataTable>` - Reusable table with sorting, filtering, pagination
   - `<StatCard>` - Dashboard KPI cards
   - `<ClaimCard>` - Claim list item
   - `<Badge>` - Status badges
   - `<RiskScoreIndicator>` - Circular progress for fraud score
   - `<Chart>` - Wrapper for chart components

3. **Forms**:
   - `<Input>` - Text input with validation
   - `<Select>` - Dropdown select
   - `<Textarea>` - Multi-line input
   - `<FileUpload>` - Drag & drop file upload
   - `<DatePicker>` - Date range picker
   - `<Form>` - Form wrapper with React Hook Form

4. **Feedback**:
   - `<Toast>` - Notification toasts
   - `<Modal>` - Dialog/Modal
   - `<Skeleton>` - Loading skeletons
   - `<EmptyState>` - No data state
   - `<ErrorBoundary>` - Error boundary

5. **Navigation**:
   - `<Tabs>` - Tab navigation
   - `<Pagination>` - Table pagination
   - `<Stepper>` - Multi-step form progress

---

## 🔒 Security Requirements

1. **Authentication**:
   - Never store passwords in frontend
   - Use secure token storage (httpOnly cookies preferred)
   - Implement token expiry handling
   - Clear sensitive data on logout

2. **Input Validation**:
   - Client-side validation with Zod
   - Sanitize user inputs
   - Validate file types and sizes before upload

3. **XSS Prevention**:
   - Use React's built-in XSS protection
   - Don't use `dangerouslySetInnerHTML` without sanitization

4. **API Security**:
   - Always send token in Authorization header
   - Handle 401/403 responses gracefully
   - Don't expose sensitive data in console logs

---

## 📱 Responsive Design Requirements

**Breakpoints**:
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

**Mobile Optimizations**:
- Hamburger menu for navigation
- Stack cards vertically
- Horizontal scroll for tables (with sticky first column)
- Bottom sheet for modals
- Larger touch targets (min 44px)
- Hide less critical columns on mobile

---

## ⚡ Performance Requirements

1. **Code Splitting with React.lazy()**:
   ```typescript
   // Lazy load route components
   const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard'));
   const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
   const CreateClaim = lazy(() => import('./pages/CreateClaim'));
   
   // Use with Suspense
   <Suspense fallback={<LoadingSpinner />}>
     <CustomerDashboard />
   </Suspense>
   ```

2. **Image Optimization**:
   - Lazy load images with Intersection Observer
   - Show thumbnails, load full size on click
   - Use appropriate image formats (WebP with fallback)

3. **Bundle Size** (Vite):
   - Keep initial bundle < 200KB (gzipped)
   - Use tree-shaking (automatic with Vite)
   - Avoid importing entire libraries
   - Use dynamic imports for heavy dependencies

4. **Loading States**:
   - Show skeletons while data loads
   - Optimistic updates where possible
   - Loading indicators for async actions

---

## 🧪 Testing Requirements

1. **Unit Tests**:
   - Test utility functions
   - Test custom hooks
   - Use Vitest or Jest

2. **Component Tests**:
   - Test with React Testing Library
   - Test user interactions
   - Test error states

3. **E2E Tests** (Optional):
   - Playwright or Cypress
   - Test critical user flows

---

## 📦 Deployment Considerations

### **1. Environment Variables** (Vite)
```bash
# .env.development
VITE_API_URL=http://localhost:5000

# .env.production
VITE_API_URL=https://api.claimlens.com
```

**Access in code**:
```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

### **2. Build Optimization** (Vite)
```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

**Vite automatically provides**:
- Minification
- Tree-shaking
- Code splitting
- Asset optimization

### **3. Deployment Platforms** (React + Vite)
- **Vercel** (recommended for React)
- **Netlify** (great for static sites)
- **AWS S3 + CloudFront**
- **GitHub Pages**
- **Render**

### **4. Build Configuration** (vite.config.ts)
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    sourcemap: false, // disable in production
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
          'chart-vendor': ['recharts'],
        },
      },
    },
  },
});
```

---

## 📝 Deliverables Checklist

- [ ] Complete React/Next.js application
- [ ] All API endpoints integrated
- [ ] TypeScript interfaces for all data models
- [ ] Responsive design (mobile, tablet, desktop)
- [ ] Authentication flow with JWT
- [ ] Customer dashboard with claim creation
- [ ] Admin dashboard with analytics
- [ ] Claim details page with AI analysis display
- [ ] File upload with validation
- [ ] Data tables with sorting/filtering
- [ ] Charts and visualizations
- [ ] Error handling and loading states
- [ ] Toast notifications
- [ ] README with setup instructions
- [ ] Environment variable template (.env.example)

---

## 🎯 Success Criteria

The frontend is considered complete when:

1. ✅ All 9 backend endpoints are successfully integrated
2. ✅ Both user roles (customer, admin) have full functionality
3. ✅ Claim creation flow works end-to-end with file upload
4. ✅ AI analysis results display correctly with visualizations
5. ✅ Admin can approve/reject claims and view analytics
6. ✅ Application is fully responsive on all device sizes
7. ✅ No console errors or warnings in production build
8. ✅ Loading states and error handling work correctly
9. ✅ TypeScript has no type errors
10. ✅ Application follows modern React best practices

---

## 🚀 Example User Flows to Implement

### **Flow 1: Customer Creates Claim**
1. Login as customer
2. Navigate to dashboard
3. Click "New Claim"
4. Fill policy number (step 1) → Next
5. Enter description (step 2) → Next
6. Upload 2-3 documents (step 3) → Next
7. Review information (step 4) → Submit
8. Show success message with claim ID
9. Redirect to claim details page
10. Display AI analysis results (fraud score, risk factors)

### **Flow 2: Admin Reviews Claim**
1. Login as admin
2. Navigate to dashboard
3. See pending claims count
4. Click on high-risk claim from table
5. View claim details + AI analysis
6. Review documents
7. Check fraud score and risk factors
8. Make decision: Approve/Reject
9. Enter admin notes
10. Submit decision
11. Show success toast
12. Return to claims list

### **Flow 3: Admin Views Analytics**
1. Login as admin
2. Navigate to analytics page
3. View KPIs (total claims, avg processing time)
4. Analyze claims over time chart
5. Check fraud distribution pie chart
6. Filter by date range
7. Export data to CSV

---

## 💡 Design Inspiration References

**Recommended Design Systems to Reference**:
1. Stripe Dashboard (clean, professional)
2. Vercel Dashboard (modern, fast)
3. Linear App (minimalist, efficient)
4. Notion (organized, clear hierarchy)

**Color Coding Standards**:
- Status: Pending (Yellow), Approved (Green), Rejected (Red), Under Review (Orange)
- Risk: Low (Green), Medium (Orange), High (Red)
- Actions: Primary (Blue), Danger (Red), Secondary (Gray)

---

## 🎨 Additional Polish Features

1. **Dark Mode** (Optional but recommended):
   - Toggle in user menu
   - Persist preference
   - Smooth transition

2. **Animations**:
   - Framer Motion for page transitions
   - Subtle hover effects
   - Loading animations

3. **Accessibility**:
   - Keyboard navigation
   - ARIA labels
   - Focus indicators
   - Screen reader support

4. **Progressive Web App** (Optional):
   - Service worker
   - Offline support
   - Install prompt

---

**START BUILDING NOW!** 🚀

Use this prompt to create a world-class insurance claim management frontend that integrates perfectly with the ClaimLens backend API.
