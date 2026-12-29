import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card } from '../components/common/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';

export default function Settings() {
  const { user, profile, refreshProfile } = useAuth();
  const { addToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setUsername(profile.username || '');
      setBio(profile.bio || '');
    }
  }, [profile]);

  const isDirty =
    fullName !== (profile?.full_name || '') ||
    username !== (profile?.username || '') ||
    bio !== (profile?.bio || '');

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user?.id || !isDirty) return;
    setSaving(true);
    try {
      await authService.updateProfile(user.id, {
        full_name: fullName.trim(),
        username: username.trim(),
        bio: bio.trim(),
      });
      await refreshProfile();
      addToast('Profile updated successfully.', 'success');
    } catch (err) {
      addToast(err?.message || 'Failed to update profile.', 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Settings"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Settings' }]}
    >
      <div className="grid-2">
        <Card>
          <div className="card-header">
            <h2 className="card-title">Profile Information</h2>
            <Badge variant={profile?.is_eligible ? 'active' : 'neutral'}>
              {profile?.is_eligible ? 'Eligible' : 'Not Eligible'}
            </Badge>
          </div>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div className="form-group">
              <label htmlFor="set-fullname" className="form-label">Full Name</label>
              <input
                id="set-fullname"
                className="form-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="set-username" className="form-label">Username</label>
              <input
                id="set-username"
                className="form-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="optional_handle"
              />
            </div>

            <div className="form-group">
              <label htmlFor="set-bio" className="form-label">Bio</label>
              <textarea
                id="set-bio"
                className="form-textarea"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Short governance bio..."
              />
            </div>

            <Button type="submit" disabled={!isDirty || saving}>
              {saving ? 'Saving...' : 'Save changes'}
            </Button>
          </form>
        </Card>

        <Card>
          <div className="card-header">
            <h2 className="card-title">Account &amp; Permissions</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', fontSize: 'var(--text-sm)' }}>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Email</div>
              <div style={{ marginTop: '4px' }}>{user?.email}</div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Role (Read-only)</div>
              <div className="mono" style={{ marginTop: '4px' }}>🔒 {profile?.role || 'voter'}</div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Eligibility Status (Read-only)</div>
              <div style={{ marginTop: '4px' }}>
                🔒 {profile?.is_eligible ? 'Verified Eligible' : 'Pending Verification'}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
