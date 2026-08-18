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
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 glass-panel p-8 rounded-2xl relative overflow-hidden">
        
        {/* Ambient Glow background */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Shield className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Welcome to CivicFix</h2>
          <p className="text-xs text-slate-400">Smart Campus Issue Reporting & Resolution Portal</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-xl text-xs flex items-start space-x-3 animate-fade-in">
            <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@ietagra.edu"
                className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 transition-all outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 transition-all outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 via-sky-600 to-indigo-600 hover:from-indigo-500 hover:to-sky-500 shadow-lg shadow-indigo-500/25 transition-all duration-200 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span>Sign In to Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Roles Quick Fill (Convenience for testing) */}
        <div className="pt-4 border-t border-slate-800/80">
          <p className="text-[11px] font-semibold text-slate-400 text-center mb-2 flex items-center justify-center space-x-1">
            <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>Quick Fill Demo Accounts:</span>
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemoUser('citizen')}
              className="text-[10px] bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/50 text-indigo-300 py-1.5 px-2 rounded-lg transition-colors font-medium text-center"
            >
              Citizen
            </button>
            <button
              type="button"
              onClick={() => fillDemoUser('staff')}
              className="text-[10px] bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/50 text-amber-300 py-1.5 px-2 rounded-lg transition-colors font-medium text-center"
            >
              Staff
            </button>
            <button
              type="button"
              onClick={() => fillDemoUser('admin')}
              className="text-[10px] bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-rose-500/50 text-rose-300 py-1.5 px-2 rounded-lg transition-colors font-medium text-center"
            >
              Admin
            </button>
          </div>
        </div>

        {/* Registration Link */}
        <div className="text-center pt-2">
          <p className="text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
              Register now
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;
