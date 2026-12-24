import React from 'react';
import { Link } from 'react-router-dom';
import { DaoVoteLogo } from '../components/common/Icons';

export default function AuthLayout({ children }) {
  return (
    <div className="auth-shell">
      <header className="auth-header">
        <Link to="/">
          <DaoVoteLogo />
        </Link>
        <Link to="/dashboard" className="btn btn-ghost btn-sm">
          Explore Dashboard
        </Link>
      </header>
      <main className="auth-main page-enter">
        <div className="auth-card">{children}</div>
      </main>
    </div>
  );
}
