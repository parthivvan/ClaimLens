// Main App component with React Router

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { CustomerDashboard } from '@/pages/customer/CustomerDashboard';
import { ClaimsListPage } from '@/pages/customer/ClaimsListPage';
import { NewClaimPage } from '@/pages/customer/NewClaimPage';
import { ClaimDetailsPage } from '@/pages/customer/ClaimDetailsPage';
import { SettingsPage } from '@/pages/customer/SettingsPage';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminClaimsPage } from '@/pages/admin/AdminClaimsPage';
import { AdminClaimDetailsPage } from '@/pages/admin/AdminClaimDetailsPage';
import { AnalyticsPage } from '@/pages/admin/AnalyticsPage';
import { UsersPage } from '@/pages/admin/UsersPage';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { authService } from '@/services/auth.service';

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        {/* Toast notifications */}
        <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#fff',
            color: '#333',
          },
          success: {
            iconTheme: {
              primary: '#10B981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#EF4444',
              secondary: '#fff',
            },
          },
        }}
      />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Dashboard redirect based on role */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              {authService.isAdmin() ? (
                <Navigate to="/admin/dashboard" replace />
              ) : (
                <Navigate to="/customer/dashboard" replace />
              )}
            </ProtectedRoute>
          }
        />

        {/* Customer Routes (Protected) */}
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute requiredRole="customer">
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/claims"
          element={
            <ProtectedRoute requiredRole="customer">
              <ClaimsListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/claims/new"
          element={
            <ProtectedRoute requiredRole="customer">
              <NewClaimPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/claims/:id"
          element={
            <ProtectedRoute requiredRole="customer">
              <ClaimDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/settings"
          element={
            <ProtectedRoute requiredRole="customer">
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes (Protected) */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/claims"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminClaimsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/claims/:id"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminClaimDetailsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute requiredRole="admin">
              <UsersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute requiredRole="admin">
              <AnalyticsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute requiredRole="admin">
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        {/* 404 - Not Found */}
        <Route path="*" element={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <h1 className="text-6xl font-bold text-gray-900">404</h1>
              <p className="mt-4 text-xl text-gray-600">Page not found</p>
              <a href="/" className="mt-6 inline-block btn-primary">
                Go back home
              </a>
            </div>
          </div>
        } />
      </Routes>
    </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
