/**
 * Authentication Context (src/context/AuthContext.jsx)
 * 
 * Provides global authentication state management across the application.
 * Manages user session state, local storage persistence, login/logout handlers,
 * and token revalidation on application boot.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('civicfix_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('civicfix_token') || null;
  });

  const [loading, setLoading] = useState(true);

  /**
   * Revalidate user session with backend profile endpoint on initial mount
   */
  useEffect(() => {
    const verifySession = async () => {
      if (token) {
        try {
          const response = await api.get('/auth/me');
          if (response.data.success && response.data.user) {
            setUser(response.data.user);
            localStorage.setItem('civicfix_user', JSON.stringify(response.data.user));
          }
        } catch (error) {
          console.error('Session revalidation failed:', error.message);
          logout();
        }
      }
      setLoading(false);
    };

    verifySession();
  }, [token]);

  /**
   * login Handler
   * Saves JWT token and user profile into state and localStorage.
   */
  const login = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('civicfix_token', newToken);
    localStorage.setItem('civicfix_user', JSON.stringify(userData));
  };

  /**
   * logout Handler
   * Clears state and removes token & user credentials from localStorage.
   */
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('civicfix_token');
    localStorage.removeItem('civicfix_user');
  };

  const value = {
    user,
    token,
    role: user?.role || null,
    isAuthenticated: !!token && !!user,
    loading,
    login,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom Hook to easily consume AuthContext in any component
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
