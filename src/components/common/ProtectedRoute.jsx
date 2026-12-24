import React from 'react';

/**
 * ProtectedRoute — Stage 1 Integration Point.
 * In Prompt 2, this will check `useAuth().isAuthenticated` and redirect to `/login`
 * when Supabase Auth is connected. For Stage 1 UI preview, it renders children directly.
 */
export default function ProtectedRoute({ children }) {
  return children;
}
