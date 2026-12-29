import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, EmptyState, Skeleton } from '../components/common/UI';
import { proposalService } from '../services/proposalService';

const STATUS_BADGE = {
  Draft: 'neutral',
  Active: 'active',
  Passed: 'purple',
  Rejected: 'warning',
  Closed: 'closed',
};

export default function ProposalDetails() {
  const { id } = useParams();
  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProposal = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await proposalService.getProposalById(id);
      setProposal(data);
    } catch {
      setError('Unable to load proposal details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProposal();
  }, [loadProposal]);

  if (loading) {
    return (
      <DashboardLayout title="Proposal Details" breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Proposals', to: '/proposals' }, { label: 'Loading...' }]}>
        <Skeleton height="220px" />
      </DashboardLayout>
    );
  }

  if (error || !proposal) {
    return (
      <DashboardLayout title="Proposal Not Found" breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Proposals', to: '/proposals' }, { label: 'Error' }]}>
        <EmptyState
          title="Proposal unavailable"
          description={error || 'The requested proposal ID does not exist or is not accessible.'}
          action={
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <Button variant="secondary" onClick={loadProposal}>Try again</Button>
              <Link to="/proposals" className="btn btn-primary">Back to Proposals</Link>
            </div>
          }
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={proposal.category}
      breadcrumbs={[
        { label: 'DAO VOTE', to: '/dashboard' },
        { label: 'Proposals', to: '/proposals' },
        { label: proposal.title },
      ]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
            <div>
              <Badge variant={STATUS_BADGE[proposal.status] || 'neutral'}>{proposal.status}</Badge>
              <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginTop: 'var(--space-3)' }}>
                {proposal.title}
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-2)', maxWidth: '720px' }}>
                {proposal.description}
              </p>
            </div>
            {proposal.status === 'Active' && (
              <Link to={`/voting?proposal=${proposal.id}`} className="btn btn-primary">
                Open Voting Calculator
              </Link>
            )}
          </div>

          <div className="grid-3" style={{ marginTop: 'var(--space-6)' }}>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Start Date</div>
              <div className="tabular" style={{ fontSize: 'var(--text-sm)', marginTop: '4px' }}>
                {new Date(proposal.start_at).toLocaleString()}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>End Date</div>
              <div className="tabular" style={{ fontSize: 'var(--text-sm)', marginTop: '4px' }}>
                {new Date(proposal.end_at).toLocaleString()}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Options</div>
              <div className="tabular" style={{ fontSize: 'var(--text-sm)', marginTop: '4px' }}>
                {proposal.proposal_options?.length || 0} choices
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="card-header">
            <h3 className="card-title">Proposal Options</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {(proposal.proposal_options || []).map((opt) => (
              <div
                key={opt.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: 'var(--space-4)',
                  backgroundColor: 'var(--bg-app)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                <span style={{ fontWeight: 500 }}>{opt.option_text}</span>
                <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  Option #{opt.display_order + 1}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
