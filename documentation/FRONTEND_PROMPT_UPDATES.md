# Frontend Development Prompt - Updates Summary

## ✅ Changes Made to FRONTEND_DEVELOPMENT_PROMPT.md

### 🎯 **Key Changes**:

1. **Framework Specification**
   - ❌ Removed: Next.js as an option
   - ✅ **MANDATORY**: React 18+ with Vite
   - ✅ Added complete Vite setup instructions

2. **Authentication**
   - ❌ Removed: httpOnly cookies option
   - ✅ **MANDATORY**: JWT stored in localStorage
   - ✅ Added complete JWT implementation code:
     - `authService` with login/logout/getToken
     - Token expiry checking with jwt-decode
     - Auto-redirect on 401 errors

3. **Routing**
   - ❌ Removed: Next.js routing references
   - ✅ **MANDATORY**: React Router v6
   - ✅ Added `<ProtectedRoute>` component implementation
   - ✅ Added role-based route guards (customer/admin)

4. **Styling**
   - ✅ **MANDATORY**: Tailwind CSS (confirmed)
   - ✅ Added Tailwind configuration
   - ✅ Added shadcn/ui integration

5. **API Integration**
   - ✅ Updated environment variables for Vite (`VITE_API_URL` instead of `NEXT_PUBLIC_API_URL`)
   - ✅ Added Axios interceptors with JWT token injection
   - ✅ Added complete service layer examples:
     - `api.client.ts` - Axios instance
     - `auth.service.ts` - Authentication
     - `claims.service.ts` - Claims API
     - `admin.service.ts` - Admin API

6. **Project Setup**
   - ✅ Added **"Quick Start"** section with:
     - Vite project initialization
     - Complete dependency installation commands
     - Tailwind CSS configuration
     - Recommended project structure
     - Environment variables setup

7. **Performance**
   - ❌ Removed: Next.js Image component
   - ✅ Added React.lazy() examples for code splitting
   - ✅ Added Vite-specific bundle optimization

8. **Deployment**
   - ❌ Removed: Next.js deployment references
   - ✅ Added Vite build commands
   - ✅ Added vite.config.ts with manual chunks configuration
   - ✅ Updated deployment platforms (Vercel/Netlify for React)

---

## 📦 **New Sections Added**:

### 1. **Quick Start - Project Setup** (NEW)
Complete step-by-step guide to set up a React + Vite + TypeScript project:
- Project initialization
- All npm install commands
- Tailwind configuration
- Project folder structure
- Environment variables

### 2. **JWT Authentication Flow (REQUIRED IMPLEMENTATION)** (EXPANDED)
Full code implementation with 4 sub-sections:
- Login flow with localStorage
- Token management service
- Protected route component
- Usage in App.tsx with React Router

### 3. **Axios Instance with JWT Interceptor** (EXPANDED)
Complete Axios setup with:
- Request interceptor (add JWT token)
- Response interceptor (handle 401)
- Example service functions for claims and admin

### 4. **Build Configuration** (NEW)
Added vite.config.ts example with:
- Path aliases
- Manual chunk splitting
- Sourcemap configuration

---

## 🔧 **Technical Stack - Final Specification**:

```javascript
{
  "framework": "React 18+ with Vite (MANDATORY)",
  "language": "TypeScript (strict mode)",
  "styling": "Tailwind CSS (MANDATORY)",
  "authentication": "JWT in localStorage (MANDATORY)",
  "routing": "React Router v6 (MANDATORY)",
  "stateManagement": "Zustand or React Query",
  "forms": "React Hook Form + Zod",
  "httpClient": "Axios with interceptors",
  "charts": "Recharts",
  "fileUpload": "react-dropzone",
  "notifications": "react-hot-toast or sonner",
  "icons": "Lucide React"
}
```

---

## 📋 **Complete Dependency List**:

```bash
# Core
npm install react-router-dom axios jwt-decode

# State (choose one)
npm install zustand
npm install @tanstack/react-query

# Styling
npm install -D tailwindcss postcss autoprefixer
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-select @radix-ui/react-tabs
npm install class-variance-authority clsx tailwind-merge

# Forms
npm install react-hook-form @hookform/resolvers zod

# Charts
npm install recharts

# File upload
npm install react-dropzone

# Notifications (choose one)
npm install react-hot-toast
npm install sonner

# Icons
npm install lucide-react

# Dev
npm install -D @types/node
```

---

## 🎯 **Implementation Priorities**:

### **Phase 1: Setup & Authentication**
1. Initialize Vite project
2. Install dependencies
3. Configure Tailwind CSS
4. Set up folder structure
5. Implement JWT authentication service
6. Create protected route component
7. Set up React Router with role-based guards

### **Phase 2: Core Features**
1. Build layout components (Sidebar, Header)
2. Create customer dashboard
3. Implement multi-step claim creation form
4. Build file upload component
5. Create claim details page with AI analysis display

### **Phase 3: Admin Features**
1. Build admin dashboard with KPIs
2. Create claims management table
3. Implement analytics page with charts
4. Build user management page

### **Phase 4: Polish & Deploy**
1. Add loading states and error handling
2. Implement responsive design
3. Add toast notifications
4. Test all user flows
5. Build for production
6. Deploy to Vercel/Netlify

---

## ✨ **Key Features Highlighted**:

1. **JWT Authentication** ✅
   - Secure token storage in localStorage
   - Auto-injection in all API requests
   - Auto-redirect on token expiry
   - Role-based access control

2. **React Router v6** ✅
   - Protected routes with HOC
   - Role-based route guards
   - Nested routing for layouts
   - Programmatic navigation

3. **Tailwind CSS** ✅
   - Utility-first styling
   - Custom color palette
   - Responsive design system
   - shadcn/ui integration

4. **Axios with Interceptors** ✅
   - JWT token auto-injection
   - Global error handling
   - Request/response transformation
   - Consistent API client

5. **Vite Build** ✅
   - Fast development server
   - Hot module replacement
   - Optimized production builds
   - Tree-shaking and code splitting

---

## 📚 **Documentation Structure**:

The updated prompt now has:
- ✅ 1200+ lines of comprehensive documentation
- ✅ Complete code examples (TypeScript)
- ✅ Step-by-step setup instructions
- ✅ Full JWT authentication implementation
- ✅ React Router v6 integration guide
- ✅ Vite configuration examples
- ✅ All 9 backend endpoints covered
- ✅ Component specifications
- ✅ User flow examples
- ✅ Deployment guide

---

## 🚀 **Ready to Build!**

The prompt is now **fully optimized** for:
- React 18+ with Vite ✅
- Tailwind CSS styling ✅
- JWT authentication ✅

**No Next.js references remain** - everything is React + Vite specific!

---

**Last Updated**: November 4, 2025
**Changes By**: AI Assistant
**Purpose**: Standardize tech stack to React + Vite + Tailwind + JWT
