import React from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import { Card } from '../components/common/UI';

export default function NotFound() {
  return (
    <AuthLayout>
      <Card style={{ textAlign: 'center' }}>
        <div className="mono" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--accent-blue)' }}>
          404
        </div>
        <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 600, marginTop: 'var(--space-2)' }}>
          Page Not Found
        </h1>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
          The governance route you requested does not exist.
        </p>
        <div style={{ marginTop: 'var(--space-6)' }}>
          <Link to="/dashboard" className="btn btn-primary">
            Return to Overview
          </Link>
        </div>
      </Card>
    </AuthLayout>
  );
}
