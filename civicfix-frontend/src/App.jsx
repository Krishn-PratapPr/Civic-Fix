/**
 * Application Entry & Router Component (src/App.jsx)
 * 
 * Sets up React Router DOM routes, AuthProvider wrapper, ServerStatusProvider wrapper,
 * Navbar layout, Login, Register, Unauthorized, Citizen Issue Reporting, Citizen Dashboard,
 * Staff Dashboard, and Admin Analytics Dashboard.
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ServerStatusProvider, useServerStatus } from './context/ServerStatusContext';
import ServerStartingScreen from './components/ServerStartingScreen';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Unauthorized from './pages/Unauthorized';

// Layer 5 & 6 Views
import CitizenDashboard from './pages/Citizen/Dashboard';
import CreateIssue from './pages/Citizen/CreateIssue';
import StaffDashboard from './pages/Staff/Dashboard';
import AdminDashboard from './pages/Admin/Dashboard';

/**
 * Smart Role Redirector Component
 * Automatically routes authenticated users to their corresponding role dashboard.
 */
const RoleBasedRedirect = () => {
  const { role } = useAuth();

  switch (role) {
    case 'admin':
      return <Navigate to="/admin" replace />;
    case 'staff':
      return <Navigate to="/staff" replace />;
    case 'citizen':
    default:
      return <Navigate to="/citizen" replace />;
  }
};

const AppContent = () => {
  const { isServerAwake } = useServerStatus();

  if (!isServerAwake) {
    return <ServerStartingScreen />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Root Role Redirect */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <RoleBasedRedirect />
              </ProtectedRoute>
            }
          />

          {/* Citizen Routes */}
          <Route
            path="/citizen"
            element={
              <ProtectedRoute allowedRoles={['citizen']}>
                <CitizenDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/create-issue"
            element={
              <ProtectedRoute allowedRoles={['citizen']}>
                <CreateIssue />
              </ProtectedRoute>
            }
          />

          {/* Staff Routes */}
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={['staff', 'admin']}>
                <StaffDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <ServerStatusProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ServerStatusProvider>
    </Router>
  );
};

export default App;

