import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card } from '../components/common/UI';
import { useToast } from '../context/ToastContext';

export default function Settings() {
  const { addToast } = useToast();
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [compactHashes, setCompactHashes] = useState(true);

  return (
    <DashboardLayout
      title="Settings"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Settings' }]}
    >
      <div className="grid-2">
        <Card>
          <div className="card-header">
            <h2 className="card-title">User Profile</h2>
            <Badge variant="neutral">Not Signed In</Badge>
          </div>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
            Supabase Authentication and persistent voter profiles will be connected in Prompt 2.
          </p>
          <div style={{ marginTop: 'var(--space-4)' }}>
            <Button
              variant="danger"
              onClick={() => addToast('No active session. Auth will be connected in Prompt 2.', 'info')}
            >
              Sign Out
            </Button>
          </div>
        </Card>

        <Card>
          <div className="card-header">
            <h2 className="card-title">Preferences</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 'var(--text-sm)' }}>
              <span>Proposal deadline notifications</span>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
              />
            </label>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 'var(--text-sm)' }}>
              <span>Shorten SHA-256 hashes in tables</span>
              <input
                type="checkbox"
                checked={compactHashes}
                onChange={(e) => setCompactHashes(e.target.checked)}
              />
            </label>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
