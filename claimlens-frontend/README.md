# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

# ClaimLens Frontend

A modern, production-ready React.js frontend for ClaimLens - an AI-powered insurance claim automation system.

## 🚀 Tech Stack

- **Framework**: React 18+ with Vite
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **Authentication**: JWT (localStorage)
- **Routing**: React Router v6
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Charts**: Recharts
- **UI Components**: Custom + shadcn/ui patterns
- **Icons**: Lucide React
- **Notifications**: react-hot-toast

## 📋 Prerequisites

- Node.js 20.x or higher
- npm 10.x or higher
- Backend API running (default: http://localhost:5000)

## 🛠️ Installation

### 1. Install Dependencies
```bash
# Install all dependencies
npm install
```

### 2. Configure Environment
```bash
# Environment is already configured in .env.development
# Default API URL: http://localhost:5000
```

### 3. Start Development Server
```bash
npm run dev
```

Visit: **http://localhost:3000**

## 📁 Project Structure

```
claimlens-frontend/
├── src/
│   ├── components/        # React components
│   │   ├── ui/           # Base UI components
│   │   ├── layout/       # Layout (Sidebar, Header)
│   │   ├── forms/        # Form components
│   │   └── shared/       # Shared components
│   ├── pages/            # Route pages
│   │   ├── auth/         # Login, Register
│   │   ├── customer/     # Customer features
│   │   └── admin/        # Admin features
│   ├── services/         # API services
│   ├── hooks/            # Custom hooks
│   ├── types/            # TypeScript interfaces
│   ├── utils/            # Helpers
│   └── config/           # Configuration
├── .env.development      # Dev environment
└── .env.production       # Prod environment
```

## 🎨 Available Scripts

```bash
npm run dev      # Start development server (port 3000)
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Lint code
```

## 🌈 Features

### Customer
- ✅ Register/Login with JWT
- ✅ Create claims with document upload
- ✅ View claim history
- ✅ View AI fraud analysis
- ✅ Track claim status

### Admin
- ✅ View all claims
- ✅ Approve/reject claims
- ✅ Analytics dashboard
- ✅ User management
- ✅ Export data

## 📚 Documentation

- [**SETUP_GUIDE.md**](./SETUP_GUIDE.md) - Detailed setup instructions
- [**FRONTEND_IMPLEMENTATION_PLAN.md**](./FRONTEND_IMPLEMENTATION_PLAN.md) - 6-phase development plan
- [**Backend API**](../BACKEND_ARCHITECTURE.md) - API documentation

## 🎯 Development Status

- ✅ **Phase 1**: Project Setup & Foundation **COMPLETE**
- ⏳ **Phase 2**: Authentication & API Setup
- ⏳ **Phase 3**: Core UI Components
- ⏳ **Phase 4**: Customer Features
- ⏳ **Phase 5**: Admin Features
- ⏳ **Phase 6**: Polish & Optimization

## 🚀 Quick Start

```bash
# Navigate to frontend
cd claimlens-frontend

# Install dependencies (if not already done)
npm install

# Start dev server
npm run dev

# Open browser
# http://localhost:3000
```

## 🔐 Authentication

- JWT tokens stored in localStorage
- Auto-injection in API requests
- Protected routes with role-based access
- Auto-redirect on token expiry

## 🎨 Tailwind Custom Classes

```jsx
// Buttons
<button className="btn-primary">Primary</button>
<button className="btn-secondary">Secondary</button>
<button className="btn-danger">Danger</button>

// Cards
<div className="card">Content</div>

// Badges
<span className="badge badge-pending">Pending</span>
<span className="badge badge-approved">Approved</span>
<span className="badge badge-rejected">Rejected</span>
```

## 🔧 Troubleshooting

### Dependencies issue
```bash
rm -rf node_modules package-lock.json
npm install
```

### Tailwind not working
1. Check `tailwind.config.js` exists
2. Restart dev server

### Path aliases not working
- Restart VS Code TypeScript server (Ctrl+Shift+P → "Restart TS Server")

---

**Built with ❤️ using React + Vite + TypeScript + Tailwind CSS**

**Version**: 1.0.0  
**Phase**: 1 of 6 Complete ✅
