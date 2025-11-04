# 🚀 ClaimLens Frontend - Setup Guide

## ✅ Phase 1 Complete - What's Done

### 1. Project Initialization ✓
- ✅ Vite project created with React + TypeScript template
- ✅ Base dependencies installed (React, ReactDOM, Vite)
- ✅ Development server configured (port 3000)

### 2. Configuration Files ✓
- ✅ **tailwind.config.js** - Tailwind CSS configuration with custom colors
- ✅ **vite.config.ts** - Vite build configuration with path aliases
- ✅ **tsconfig.app.json** - TypeScript configuration with strict mode
- ✅ **.env.development** - Development environment variables
- ✅ **.env.production** - Production environment variables
- ✅ **.env.example** - Environment variables template

### 3. Styling Setup ✓
- ✅ **src/index.css** - Tailwind CSS imports + custom utility classes
- ✅ Custom color palette (primary, success, warning, error, risk levels)
- ✅ Component utility classes (btn-primary, card, badge, input-field)

### 4. Project Structure ✓
```
src/
├── components/
│   ├── ui/              ✓ UI components
│   ├── layout/          ✓ Layout components
│   ├── forms/           ✓ Form components
│   └── shared/          ✓ Shared components
├── pages/
│   ├── auth/            ✓ Login/Register pages
│   ├── customer/        ✓ Customer pages
│   └── admin/           ✓ Admin pages
├── services/            ✓ API services
├── hooks/               ✓ Custom React hooks
├── types/               ✓ TypeScript interfaces
├── utils/               ✓ Helper functions
├── config/              ✓ Configuration files
└── assets/
    └── images/          ✓ Image assets
```

---

## 📦 Dependencies to Install

**Run these commands in the `claimlens-frontend` directory:**

```powershell
# Navigate to frontend
cd "C:\Users\Parthiv Vanapalli\Desktop\ClaimLens 2 4-11-2025(2.50 am)\ClaimLens-main\claimlens-frontend"

# Install core dependencies
npm install react-router-dom axios jwt-decode zustand

# Install form handling
npm install react-hook-form @hookform/resolvers zod

# Install UI libraries
npm install recharts react-dropzone react-hot-toast lucide-react

# Install Tailwind utilities
npm install class-variance-authority clsx tailwind-merge

# Install dev dependencies
npm install -D tailwindcss postcss autoprefixer @types/node

# Initialize Tailwind CSS
npx tailwindcss init -p
```

---

## 🎯 Next Steps - Phase 2: Authentication & API Setup

### Tasks:
1. Create TypeScript interfaces (`src/types/index.ts`)
2. Set up Axios client with interceptors (`src/services/api.client.ts`)
3. Create authentication service (`src/services/auth.service.ts`)
4. Build login page (`src/pages/auth/LoginPage.tsx`)
5. Build register page (`src/pages/auth/RegisterPage.tsx`)
6. Create ProtectedRoute component (`src/components/ProtectedRoute.tsx`)
7. Set up React Router configuration (`src/App.tsx`)
8. Create authentication state with Zustand (`src/stores/authStore.ts`)

---

## 🏃 Quick Start Commands

### Development Server:
```powershell
cd "C:\Users\Parthiv Vanapalli\Desktop\ClaimLens 2 4-11-2025(2.50 am)\ClaimLens-main\claimlens-frontend"
npm run dev
```
Then open: http://localhost:3000

### Build for Production:
```powershell
npm run build
```

### Preview Production Build:
```powershell
npm run preview
```

---

## 📋 Current File Changes

### Modified Files:
1. **src/index.css** - Replaced with Tailwind CSS imports
2. **vite.config.ts** - Added path aliases and build optimization
3. **tsconfig.app.json** - Added path aliases configuration

### Created Files:
1. **.env.development** - Development environment variables
2. **.env.production** - Production environment variables
3. **.env.example** - Environment variables template
4. **tailwind.config.js** - Tailwind CSS configuration
5. **phase1-setup.ps1** - Automated setup script
6. **create-structure.ps1** - Folder structure creation script

---

## 🎨 Custom Tailwind Classes Available

### Buttons:
- `.btn-primary` - Primary blue button
- `.btn-secondary` - Secondary gray button
- `.btn-danger` - Danger red button

### Components:
- `.card` - White card with shadow
- `.input-field` - Styled input field with focus ring
- `.badge` - Badge with variants:
  - `.badge-pending` - Yellow badge
  - `.badge-approved` - Green badge
  - `.badge-rejected` - Red badge
  - `.badge-review` - Orange badge

### Colors Available:
- `bg-primary` / `text-primary` - #3B82F6 (blue)
- `bg-success` / `text-success` - #10B981 (green)
- `bg-warning` / `text-warning` - #F59E0B (amber)
- `bg-error` / `text-error` - #EF4444 (red)
- `bg-risk-low` - Green
- `bg-risk-medium` - Orange
- `bg-risk-high` - Red

---

## 🔧 Troubleshooting

### If npm install fails:
1. Delete `node_modules` folder
2. Delete `package-lock.json`
3. Run `npm install` again

### If Tailwind CSS doesn't work:
1. Make sure `tailwindcss init -p` was run
2. Check `tailwind.config.js` exists
3. Verify `src/index.css` has `@tailwind` directives
4. Restart dev server

### If path aliases don't work:
1. Check `vite.config.ts` has path aliases
2. Check `tsconfig.app.json` has paths configuration
3. Restart VS Code TypeScript server (Ctrl+Shift+P → "Restart TS Server")

---

## 📚 Useful VS Code Extensions

1. **ESLint** - JavaScript/TypeScript linting
2. **Prettier** - Code formatting
3. **Tailwind CSS IntelliSense** - Tailwind class autocomplete
4. **Path Intellisense** - File path autocomplete
5. **Auto Import** - Automatic import statements

---

## 🎯 Ready to Continue?

**Your Phase 1 is now complete!** 🎉

To start Phase 2 (Authentication), you need to:
1. **Install all dependencies** (run the commands above)
2. **Start the dev server** (`npm run dev`)
3. **Begin creating authentication files**

I can now help you build Phase 2 components! Let me know when you're ready to continue.

---

**Last Updated**: November 4, 2025  
**Phase**: 1 of 6 Complete ✅
