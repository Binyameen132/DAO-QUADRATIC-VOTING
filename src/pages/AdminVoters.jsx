import React, { useCallback, useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, EmptyState, Skeleton } from '../components/common/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';

export default function AdminVoters() {
  const { profile } = useAuth();
  const { addToast } = useToast();
  const [voters, setVoters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const loadVoters = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-voters', {
        method: 'GET',
      });
      if (error) throw error;
      setVoters(data?.voters || []);
    } catch (err) {
      addToast(err?.message || 'Unable to load voters.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    if (profile?.role === 'admin') {
      loadVoters();
    } else {
      setLoading(false);
    }
  }, [profile?.role, loadVoters]);

  const toggleEligibility = async (targetUserId, approve) => {
    setUpdatingId(targetUserId);
    try {
      const { data, error } = await supabase.functions.invoke('admin-voters', {
        body: { target_user_id: targetUserId, approve },
      });
      if (error || data?.error) throw new Error(data?.error || error?.message);
      addToast(approve ? 'Voter approved.' : 'Voter eligibility revoked.', 'success');
      await loadVoters();
    } catch (err) {
      addToast(err?.message || 'Action failed.', 'danger');
    } finally {
      setUpdatingId(null);
    }
  };

  if (profile?.role !== 'admin') {
    return (
      <DashboardLayout title="Admin Voters">
        <EmptyState
          title="Admin Access Required"
          description="Only administrators can approve or revoke voter eligibility."
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Admin: Voter Eligibility"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Admin Voters' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <Card>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
            <strong>Sybil Resistance Policy:</strong> Approving eligible accounts reduces Sybil attacks,
            but does not independently prevent them. The admin must verify that each person has only one account.
          </p>
        </Card>

        {loading ? (
          <Skeleton height="200px" />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {voters.map((v) => (
                  <tr key={v.id}>
                    <td data-label="Name">{v.full_name || '—'}</td>
                    <td data-label="Username" className="mono">{v.username || '—'}</td>
                    <td data-label="Role"><Badge variant="neutral">{v.role}</Badge></td>
                    <td data-label="Status">
                      <Badge variant={v.is_eligible ? 'active' : 'warning'}>
                        {v.is_eligible ? 'Eligible' : 'Pending / Revoked'}
                      </Badge>
                    </td>
                    <td data-label="Action">
                      <Button
                        size="sm"
                        variant={v.is_eligible ? 'danger' : 'primary'}
                        disabled={updatingId === v.id}
                        onClick={() => toggleEligibility(v.id, !v.is_eligible)}
                      >
                        {v.is_eligible ? 'Revoke' : 'Approve'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
