import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import { Spinner } from './components/UI';

import Login          from './pages/Login';
import Register       from './pages/Register';
import Unauthorized   from './pages/Unauthorized';

import AdminDashboard from './pages/AdminDashboard';
import AdminUsers     from './pages/AdminUsers';
import AdminStores    from './pages/AdminStores';

import StoresList     from './pages/StoresList';
import ChangePassword from './pages/ChangePassword';

import OwnerDashboard from './pages/OwnerDashboard';

function AppLayout({ children }) {
  return (
    <div className="layout">
      <Sidebar />
      <main className="main">{children}</main>
    </div>
  );
}

// Redirect logged-in users away from /login and /register
function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return children;
  if (user.role === 'admin')       return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'store_owner') return <Navigate to="/owner/dashboard" replace />;
  return <Navigate to="/stores" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Admin routes */}
      <Route path="/admin/dashboard" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AppLayout><AdminDashboard /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/users" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AppLayout><AdminUsers /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/stores" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AppLayout><AdminStores /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Normal user routes */}
      <Route path="/stores" element={
        <ProtectedRoute allowedRoles={['user']}>
          <AppLayout><StoresList /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Store owner routes */}
      <Route path="/owner/dashboard" element={
        <ProtectedRoute allowedRoles={['store_owner']}>
          <AppLayout><OwnerDashboard /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Shared: change password (all roles) */}
      <Route path="/change-password" element={
        <ProtectedRoute allowedRoles={['user', 'store_owner', 'admin']}>
          <AppLayout><ChangePassword /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <ToastContainer
          position="bottom-right"
          autoClose={3000}
          hideProgressBar={false}
          theme="light"
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
