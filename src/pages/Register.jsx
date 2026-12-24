import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import { Button, Card } from '../components/common/UI';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { addToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    addToast('Registration will be connected to Supabase Auth in Prompt 2.', 'info');
  };

  return (
    <AuthLayout>
      <Card>
        <h1 className="card-title" style={{ fontSize: 'var(--text-xl)' }}>Create Voter Account</h1>
        <p className="card-subtitle" style={{ marginTop: '4px', marginBottom: 'var(--space-6)' }}>
          Voter eligibility &amp; profiles will be persisted in Prompt 2.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="form-group">
            <label htmlFor="reg-name" className="form-label">Full Name</label>
            <input
              id="reg-name"
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email" className="form-label">Email Address</label>
            <input
              id="reg-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voter@university.edu"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-password" className="form-label">Password</label>
            <input
              id="reg-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <Button type="submit" style={{ width: '100%' }}>
            Create Account
          </Button>
        </form>

        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-4)', textAlign: 'center' }}>
          Already registered? <Link to="/login">Sign In</Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
