import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Skeleton } from './UI';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="app-shell">
        <aside className="sidebar" aria-hidden="true">
          <div className="sidebar-header">
            <Skeleton width="120px" height="24px" />
          </div>
          <div style={{ padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} height="36px" />
            ))}
          </div>
        </aside>
        <div className="main-wrapper">
          <header className="topbar">
            <Skeleton width="160px" height="24px" />
            <Skeleton width="100px" height="32px" />
          </header>
          <main className="main-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="grid-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} height="100px" />
              ))}
            </div>
            <Skeleton height="280px" />
          </main>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
