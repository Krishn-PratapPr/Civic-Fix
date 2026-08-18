/**
 * Protected Route Component (src/components/ProtectedRoute.jsx)
 * 
 * Guards routes against unauthenticated users and enforces Role-Based Access Control (RBAC).
 * 
 * Props:
 * - allowedRoles: Optional array of permitted user roles (e.g. ['citizen', 'admin'])
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, role, loading } = useAuth();
  const location = useLocation();

  // 1. Show loading spinner while AuthContext hydrates session
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 font-medium">Verifying security session...</p>
        </div>
      </div>
    );
  }

  // 2. Redirect to Login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Check RBAC role permission if allowedRoles is specified
  if (allowedRoles && allowedRoles.length > 0) {
    if (!allowedRoles.includes(role)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  // 4. Render protected component
  return children;
};

export default ProtectedRoute;
