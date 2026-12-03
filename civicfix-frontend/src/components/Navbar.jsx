/**
 * Navbar Component (src/components/Navbar.jsx)
 *
 * Persistent top navigation bar displaying brand identity, role-appropriate links
 * with active indicators, user profile + role badge, and logout control.
 */

import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, LogOut, LayoutDashboard, PlusCircle, ClipboardList, BarChart3 } from 'lucide-react';
import { getRoleBadgeClass } from '../utils/badges';

const Navbar = () => {
  const { user, isAuthenticated, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-50 text-[var(--brand-primary)]'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-slate-100'
    }`;

  const renderRoleLinks = () => {
    if (!isAuthenticated) return null;

    if (role === 'citizen') {
      return (
        <>
          <NavLink to="/citizen" end className={navLinkClass}>
            <LayoutDashboard className="w-4 h-4" />
            <span>My Reports</span>
          </NavLink>
          <NavLink to="/citizen/create-issue" className={navLinkClass}>
            <PlusCircle className="w-4 h-4" />
            <span>Report Issue</span>
          </NavLink>
        </>
      );
    }

    if (role === 'staff') {
      return (
        <NavLink to="/staff" className={navLinkClass}>
          <ClipboardList className="w-4 h-4" />
          <span>Resolution Queue</span>
        </NavLink>
      );
    }

    if (role === 'admin') {
      return (
        <>
          <NavLink to="/admin" className={navLinkClass}>
            <BarChart3 className="w-4 h-4" />
            <span>Console</span>
          </NavLink>
          <NavLink to="/staff" className={navLinkClass}>
            <ClipboardList className="w-4 h-4" />
            <span>Staff Queue</span>
          </NavLink>
        </>
      );
    }

    return null;
  };

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Left: Brand & Role Navigation */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-lg bg-[var(--brand-primary)] flex items-center justify-center text-white shadow-sm">
                <Shield className="w-5 h-5" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                  CivicFix
                </span>
                <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                  Campus Portal
                </span>
              </div>
            </Link>

            {isAuthenticated && (
              <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
                {renderRoleLinks()}
              </nav>
            )}
          </div>

          {/* Right: User Identity & Actions */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                  <div className="w-7 h-7 rounded-full bg-blue-100 text-[var(--brand-primary)] flex items-center justify-center font-semibold text-xs shrink-0">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{user?.name}</p>
                    <p className="text-[11px] text-[var(--text-secondary)] truncate max-w-[140px]">
                      {user?.email}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-semibold capitalize px-2 py-0.5 rounded-full border ${getRoleBadgeClass(role)}`}
                  >
                    {role}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:bg-slate-50 hover:text-[var(--text-primary)] transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="civic-btn-primary text-sm py-2 px-4"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Role Navigation Bar */}
        {isAuthenticated && (
          <nav
            className="flex md:hidden items-center gap-1 pb-2.5 overflow-x-auto border-t border-[var(--border-subtle)] pt-2"
            aria-label="Mobile navigation"
          >
            {renderRoleLinks()}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Navbar;
