/**
 * App.js — Top-level router and auth guard
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import AppLayout   from './components/AppLayout';
import LoginPage   from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard   from './pages/Dashboard';
import TasksPage   from './pages/TasksPage';
import ResourcesPage from './pages/ResourcesPage';

// Protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-page"><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" replace />;
};

// Redirect to dashboard if already logged in
const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-page"><div className="spinner" /></div>;
  return user ? <Navigate to="/dashboard" replace /> : children;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />

    <Route path="/login" element={
      <GuestRoute><LoginPage /></GuestRoute>
    } />

    <Route path="/register" element={
      <GuestRoute><RegisterPage /></GuestRoute>
    } />

    <Route element={
      <ProtectedRoute><AppLayout /></ProtectedRoute>
    }>
      <Route path="/dashboard"  element={<Dashboard />} />
      <Route path="/tasks"      element={<TasksPage />} />
      <Route path="/resources"  element={<ResourcesPage />} />
    </Route>

    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);

const App = () => (
  <AuthProvider>
    <Router>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a1d27',
            color: '#e8eaf0',
            border: '1px solid #2a2e42',
            fontSize: '13px',
          },
        }}
      />
    </Router>
  </AuthProvider>
);

export default App;
