import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import { Button, Card } from '../components/common/UI';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { addToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    addToast('Supabase Auth will be connected in Prompt 2.', 'info');
  };

  return (
    <AuthLayout>
      <Card>
        <h1 className="card-title" style={{ fontSize: 'var(--text-xl)' }}>Sign In to DAO VOTE</h1>
        <p className="card-subtitle" style={{ marginTop: '4px', marginBottom: 'var(--space-6)' }}>
          Authentication will be connected to Supabase Auth in Prompt 2.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">Email Address</label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voter@university.edu"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">Password</label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <Button type="submit" style={{ width: '100%' }}>
            Sign In
          </Button>
        </form>

        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-4)', textAlign: 'center' }}>
          Need an account? <Link to="/register">Register</Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
