import React from 'react';
import { Link, useParams } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Card, EmptyState } from '../components/common/UI';
import { SAMPLE_PROPOSALS } from '../data/mockData';

export default function ProposalDetails() {
  const { id } = useParams();
  const proposal = SAMPLE_PROPOSALS.find((p) => p.id === id) || SAMPLE_PROPOSALS[0];

  if (!proposal) {
    return (
      <DashboardLayout title="Proposal Not Found">
        <EmptyState title="Proposal not found" description="The requested proposal ID does not exist." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={proposal.id}
      breadcrumbs={[
        { label: 'DAO VOTE', to: '/dashboard' },
        { label: 'Proposals', to: '/proposals' },
        { label: proposal.id },
      ]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
            <div>
              <Badge variant={proposal.status === 'Active' ? 'active' : proposal.status === 'Upcoming' ? 'upcoming' : 'closed'}>
                {proposal.status}
              </Badge>
              <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginTop: 'var(--space-3)' }}>
                {proposal.title}
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-2)', maxWidth: '720px' }}>
                {proposal.description}
              </p>
            </div>
            {proposal.status === 'Active' && (
              <Link to={`/voting?proposal=${proposal.id}`} className="btn btn-primary">
                Vote on Proposal
              </Link>
            )}
          </div>

          <div className="grid-4" style={{ marginTop: 'var(--space-6)' }}>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Creator</div>
              <div className="mono" style={{ fontSize: 'var(--text-sm)', marginTop: '4px' }}>{proposal.creator}</div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Created</div>
              <div className="tabular" style={{ fontSize: 'var(--text-sm)', marginTop: '4px' }}>{proposal.createdAt}</div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Deadline</div>
              <div className="tabular" style={{ fontSize: 'var(--text-sm)', marginTop: '4px' }}>{proposal.deadline}</div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Credit Budget</div>
              <div className="tabular" style={{ fontSize: 'var(--text-sm)', marginTop: '4px' }}>{proposal.creditBudget} credits</div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="card-header">
            <h3 className="card-title">Proposal Options</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {proposal.options.map((opt) => (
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
                <span style={{ fontWeight: 500 }}>{opt.label}</span>
                <span className="tabular mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                  {opt.votes} votes · {opt.credits} credits
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
