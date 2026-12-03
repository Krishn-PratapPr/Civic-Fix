/**
 * Unauthorized Page (src/pages/Unauthorized.jsx)
 *
 * Displayed when an authenticated user attempts to access a route restricted to another role.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Unauthorized = () => {
  const { role } = useAuth();

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[var(--bg-app)]">
      <div className="max-w-md w-full text-center space-y-6 civic-card p-8">
        <div className="mx-auto w-14 h-14 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">
            403 — Access Restricted
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Your current role (
            <span className="font-semibold uppercase text-red-700">{role || 'guest'}</span>
            ) does not have permission to view this section of CivicFix.
          </p>
        </div>

        <div className="pt-2">
          <Link to="/" className="civic-btn-secondary">
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
