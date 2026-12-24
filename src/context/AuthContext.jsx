import React, { createContext, useContext } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext(null);

/**
 * AuthContext — Stage 1 Foundation.
 * Real Supabase Auth session management will be connected in Prompt 2.
 * We do NOT fabricate an authenticated session here.
 */
export function AuthProvider({ children }) {
  const value = {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    isSupabaseConfigured,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
