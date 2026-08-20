import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { setAccessToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Initialize Auth State on App Load
  useEffect(() => {
    async function initAuth() {
      try {
        const res = await api.post('/auth/refresh');
        const { accessToken, user } = res.data;
        setAccessToken(accessToken);
        setUser(user);
      } catch (err) {
        // No valid refresh token found on startup; user remains logged out
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    initAuth();

    const handleUnauthorized = () => {
      setUser(null);
      setAccessToken(null);
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    setAuthError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { accessToken, user } = res.data;
      setAccessToken(accessToken);
      setUser(user);
      return user;
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setAuthError(message);
      throw new Error(message);
    }
  };

  const register = async (userData) => {
    setAuthError(null);
    try {
      const res = await api.post('/auth/register', userData);
      const { accessToken, user } = res.data;
      setAccessToken(accessToken);
      setUser(user);
      return user;
    } catch (err) {
      const message = err.response?.data?.message || err.response?.data?.details?.[0]?.message || 'Registration failed.';
      setAuthError(message);
      throw new Error(message);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, authError, login, register, logout, setAuthError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
