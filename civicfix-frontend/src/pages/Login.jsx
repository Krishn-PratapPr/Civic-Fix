/**
 * Login Page (src/pages/Login.jsx)
 *
 * Authenticates users against POST /api/auth/login and stores JWT in AuthContext.
 * Features demo user quick-fill credentials for easy evaluation in interviews & testing.
 */

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Shield, Lock, Mail, AlertCircle, ArrowRight, UserCheck } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/auth/login', {
        email,
        password
      });

      if (response.data.success) {
        const { token, user } = response.data;
        login(token, user);

        // Redirect to intended route or default dashboard
        navigate(from, { replace: true });
      } else {
        setError(response.data.message || 'Login failed.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Server error during authentication. Check API server.');
    } finally {
      setLoading(false);
    }
  };

  // Helper function to fill demo credentials
  const fillDemoUser = (demoRole) => {
    switch (demoRole) {
      case 'citizen':
        setEmail('student@ietagra.edu');
        setPassword('citizen123');
        break;
      case 'staff':
        setEmail('staff.electrical@ietagra.edu');
        setPassword('staff123');
        break;
      case 'admin':
        setEmail('admin@ietagra.edu');
        setPassword('admin123');
        break;
      default:
        break;
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[var(--bg-app)]">
      <div className="max-w-md w-full civic-card p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[var(--brand-primary)]">
            <Shield className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Sign in to CivicFix
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Campus infrastructure reporting & resolution portal
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-medium text-[var(--text-primary)] mb-1.5">
              Email address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@ietagra.edu"
                className="civic-input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-primary)] mb-1.5">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="civic-input pl-10"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="civic-btn-primary w-full py-2.5"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Roles Quick Fill (Convenience for testing) */}
        <div className="pt-4 border-t border-[var(--border-subtle)]">
          <p className="text-xs font-medium text-[var(--text-secondary)] text-center mb-2.5 flex items-center justify-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
            <span>Quick-fill demo accounts</span>
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemoUser('citizen')}
              className="text-xs font-medium bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 py-1.5 px-2.5 rounded-lg transition-colors text-center"
            >
              Citizen
            </button>
            <button
              type="button"
              onClick={() => fillDemoUser('staff')}
              className="text-xs font-medium bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 py-1.5 px-2.5 rounded-lg transition-colors text-center"
            >
              Staff
            </button>
            <button
              type="button"
              onClick={() => fillDemoUser('admin')}
              className="text-xs font-medium bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 py-1.5 px-2.5 rounded-lg transition-colors text-center"
            >
              Admin
            </button>
          </div>
        </div>

        {/* Registration Link */}
        <div className="text-center pt-1">
          <p className="text-xs text-[var(--text-secondary)]">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-hover)] transition-colors"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
