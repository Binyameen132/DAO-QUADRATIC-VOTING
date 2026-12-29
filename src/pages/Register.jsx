import React, { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import { Button, Card } from '../components/common/UI';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { isAuthenticated, isLoading } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const passwordChecks = useMemo(() => ({
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /\d/.test(password),
    match: password.length > 0 && password === confirmPassword,
  }), [password, confirmPassword]);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  if (needsConfirmation) {
    return (
      <AuthLayout>
        <Card style={{ textAlign: 'center' }}>
          <h1 className="card-title" style={{ fontSize: 'var(--text-xl)' }}>Check your email</h1>
          <p className="card-subtitle" style={{ marginTop: 'var(--space-2)', marginBottom: 'var(--space-6)' }}>
            We sent a confirmation link to <strong>{email}</strong>. Please verify your email before signing in.
          </p>
          <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
            Return to Sign In
          </Link>
        </Card>
      </AuthLayout>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (!fullName.trim()) {
      setAuthError('Full name is required.');
      return;
    }
    if (!passwordChecks.length || !passwordChecks.upper || !passwordChecks.number) {
      setAuthError('Please meet all password requirements.');
      return;
    }
    if (!passwordChecks.match) {
      setAuthError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await authService.signUp({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        username: username.trim(),
      });

      if (data?.session) {
        addToast('Account created and signed in!', 'success');
        navigate('/dashboard', { replace: true });
      } else {
        setNeedsConfirmation(true);
      }
    } catch (err) {
      setPassword('');
      setConfirmPassword('');
      setAuthError(err?.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <Card>
        <h1 className="card-title" style={{ fontSize: 'var(--text-xl)' }}>Create Voter Account</h1>
        <p className="card-subtitle" style={{ marginTop: '4px', marginBottom: 'var(--space-6)' }}>
          Register to participate in DAO governance proposals.
        </p>

        {authError && (
          <div
            role="alert"
            style={{
              padding: 'var(--space-3)',
              marginBottom: 'var(--space-4)',
              borderRadius: 'var(--radius-control)',
              backgroundColor: 'var(--color-danger-subtle)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: 'var(--color-danger)',
              fontSize: 'var(--text-sm)',
            }}
          >
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="form-group">
            <label htmlFor="reg-name" className="form-label">Full Name</label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              className="form-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Alex Rivera"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-username" className="form-label">Username (optional)</label>
            <input
              id="reg-username"
              type="text"
              autoComplete="username"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="alex_dao"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email" className="form-label">Email Address</label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voter@university.edu"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-password" className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                className="form-input"
                style={{ paddingRight: '64px' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className="btn-ghost btn-sm"
                style={{ position: 'absolute', right: '6px', top: '50%', transform: 'translateY(-50%)', minHeight: '32px' }}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reg-confirm" className="form-label">Confirm Password</label>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className="form-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ color: passwordChecks.length ? 'var(--color-success)' : 'var(--text-muted)' }}>
              {passwordChecks.length ? '✓' : '○'} At least 8 characters
            </span>
            <span style={{ color: passwordChecks.upper ? 'var(--color-success)' : 'var(--text-muted)' }}>
              {passwordChecks.upper ? '✓' : '○'} One uppercase letter
            </span>
            <span style={{ color: passwordChecks.number ? 'var(--color-success)' : 'var(--text-muted)' }}>
              {passwordChecks.number ? '✓' : '○'} One number
            </span>
            <span style={{ color: passwordChecks.match ? 'var(--color-success)' : 'var(--text-muted)' }}>
              {passwordChecks.match ? '✓' : '○'} Passwords match
            </span>
          </div>

          <Button type="submit" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-4)', textAlign: 'center' }}>
          Already registered? <Link to="/login">Sign In</Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
