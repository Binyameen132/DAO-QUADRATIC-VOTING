import React from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card } from '../components/common/UI';
import { Icons } from '../components/common/Icons';
import { SAMPLE_ACTIVITY, SAMPLE_PROPOSALS } from '../data/mockData';

export default function Dashboard() {
  const activeProposals = SAMPLE_PROPOSALS.filter((p) => p.status === 'Active');
  const totalVotes = SAMPLE_PROPOSALS.reduce((sum, p) => sum + p.totalVotesCast, 0);

  return (
    <DashboardLayout title="Overview" breadcrumbs={[{ label: 'DAO VOTE' }, { label: 'Overview' }]}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {/* Summary Cards */}
        <div className="grid-4">
          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Proposals
            </div>
            <div className="tabular" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
              {SAMPLE_PROPOSALS.length}
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
              Sample governance epoch
            </div>
          </Card>

          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Active Proposals
            </div>
            <div className="tabular" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)', color: 'var(--color-success)' }}>
              {activeProposals.length}
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
              Open for quadratic voting
            </div>
          </Card>

          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Eligible Voters
            </div>
            <div className="tabular" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
              200
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
              100 credits per voter
            </div>
          </Card>

          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Votes Cast
            </div>
            <div className="tabular" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)', color: 'var(--accent-blue)' }}>
              {totalVotes}
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
              Across all sample proposals
            </div>
          </Card>
        </div>

        {/* Main Split */}
        <div className="dashboard-split">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <Card>
              <div className="card-header">
                <div>
                  <h2 className="card-title">Active Voting Campaigns</h2>
                  <p className="card-subtitle">Proposals currently accepting quadratic ballots</p>
                </div>
                <Link to="/proposals" className="btn btn-secondary btn-sm">
                  View All
                </Link>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {activeProposals.map((proposal) => {
                  const pct = Math.round((proposal.totalVoters / proposal.eligibleVoters) * 100);
                  return (
                    <div
                      key={proposal.id}
                      style={{
                        padding: 'var(--space-4)',
                        backgroundColor: 'var(--bg-app)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-control)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                        <div>
                          <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                            {proposal.id}
                          </span>
                          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginTop: '2px' }}>
                            {proposal.title}
                          </h3>
                        </div>
                        <Badge variant="active">{proposal.status}</Badge>
                      </div>

                      <div style={{ marginTop: 'var(--space-3)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                          <span className="tabular">Participation: {proposal.totalVoters}/{proposal.eligibleVoters} voters ({pct}%)</span>
                          <span>Deadline: {proposal.deadline}</span>
                        </div>
                        <div className="meter-track">
                          <div className="meter-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
                        <Link to={`/voting?proposal=${proposal.id}`} className="btn btn-primary btn-sm">
                          Cast Vote
                        </Link>
                        <Link to={`/proposals/${proposal.id}`} className="btn btn-ghost btn-sm">
                          Details
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <Card>
              <div className="card-header">
                <h2 className="card-title">Quick Actions</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <Link to="/voting" className="btn btn-primary" style={{ justifyContent: 'space-between' }}>
                  <span>Vote on Active Proposal</span>
                  <Icons.Voting />
                </Link>
                <Link to="/verification" className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
                  <span>Verify Merkle Proof</span>
                  <Icons.Verification />
                </Link>
                <Link to="/dsa-explorer" className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
                  <span>Inspect DSA Visualizations</span>
                  <Icons.DSA />
                </Link>
              </div>
            </Card>

            <Card>
              <div className="card-header">
                <h2 className="card-title">Latest Activity</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {SAMPLE_ACTIVITY.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      paddingBottom: 'var(--space-3)',
                      borderBottom: '1px solid var(--border-color)',
                    }}
                  >
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>{item.title}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {item.time}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
