import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, EmptyState, Skeleton } from '../components/common/UI';
import { Icons } from '../components/common/Icons';
import { useAuth } from '../context/AuthContext';
import { proposalService } from '../services/proposalService';
import { votingService } from '../services/votingService';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [proposals, setProposals] = useState([]);
  const [credits, setCredits] = useState({ total_credits: 0, used_credits: 0 });
  const [eligibility, setEligibility] = useState({ is_eligible: false, verification_status: 'Pending' });
  const [voteCount, setVoteCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const [propsData, creditsData, eligData, historyData] = await Promise.all([
        proposalService.listProposals(),
        votingService.getMyCredits(user.id),
        votingService.getMyEligibility(user.id),
        votingService.getMyVoteHistory(user.id),
      ]);
      setProposals(propsData);
      setCredits(creditsData);
      setEligibility(eligData);
      setVoteCount(historyData.length);
    } catch {
      setError('Unable to load governance dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const activeProposals = proposals.filter((p) => p.status === 'Active');
  const remainingCredits = Math.max(0, credits.total_credits - credits.used_credits);
  const creditPct = credits.total_credits > 0 ? Math.round((credits.used_credits / credits.total_credits) * 100) : 0;

  return (
    <DashboardLayout title="Overview" breadcrumbs={[{ label: 'DAO VOTE' }, { label: 'Overview' }]}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {error && (
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--color-danger)', fontSize: 'var(--text-sm)' }}>{error}</span>
              <Button variant="secondary" size="sm" onClick={loadDashboard}>
                Try again
              </Button>
            </div>
          </Card>
        )}

        {/* Summary Cards */}
        <div className="grid-4">
          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Proposals
            </div>
            {loading ? (
              <Skeleton height="32px" width="60px" style={{ marginTop: '8px' }} />
            ) : (
              <div className="tabular" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
                {proposals.length}
              </div>
            )}
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
              Stored in PostgreSQL
            </div>
          </Card>

          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Active Proposals
            </div>
            {loading ? (
              <Skeleton height="32px" width="60px" style={{ marginTop: '8px' }} />
            ) : (
              <div className="tabular" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)', color: 'var(--color-success)' }}>
                {activeProposals.length}
              </div>
            )}
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)' }}>
              Open for quadratic voting
            </div>
          </Card>

          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Voter Eligibility
            </div>
            {loading ? (
              <Skeleton height="28px" width="110px" style={{ marginTop: '10px' }} />
            ) : (
              <div style={{ marginTop: 'var(--space-2)' }}>
                <Badge variant={eligibility.is_eligible ? 'active' : 'neutral'}>
                  {eligibility.is_eligible ? 'Eligible' : `Not Eligible (${eligibility.verification_status})`}
                </Badge>
              </div>
            )}
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
              Role: {profile?.role || 'voter'}
            </div>
          </Card>

          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Your Credits
            </div>
            {loading ? (
              <Skeleton height="32px" width="90px" style={{ marginTop: '8px' }} />
            ) : (
              <>
                <div className="tabular" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)', color: 'var(--accent-blue)' }}>
                  {remainingCredits} <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>/ {credits.total_credits}</span>
                </div>
                <div className="meter-track" style={{ marginTop: '8px' }}>
                  <div className="meter-fill" style={{ width: `${creditPct}%` }} />
                </div>
              </>
            )}
          </Card>
        </div>

        {/* Main Split */}
        <div className="dashboard-split">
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

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <Skeleton height="96px" />
                <Skeleton height="96px" />
              </div>
            ) : activeProposals.length === 0 ? (
              <EmptyState
                icon={<Icons.Proposals width={28} height={28} />}
                title="No active proposals"
                description="There are no active governance proposals in the database right now."
                action={
                  <Link to="/proposals" className="btn btn-secondary btn-sm">
                    Browse All Proposals
                  </Link>
                }
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {activeProposals.map((proposal) => (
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
                          {proposal.category}
                        </span>
                        <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginTop: '2px' }}>
                          {proposal.title}
                        </h3>
                      </div>
                      <Badge variant="active">{proposal.status}</Badge>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-3)' }}>
                      <span>{proposal.proposal_options?.length || 0} options</span>
                      <span>Ends: {new Date(proposal.end_at).toLocaleDateString()}</span>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
                      <Link to={`/voting?proposal=${proposal.id}`} className="btn btn-primary btn-sm">
                        Open Calculator
                      </Link>
                      <Link to={`/proposals/${proposal.id}`} className="btn btn-ghost btn-sm">
                        Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <Card>
              <div className="card-header">
                <h2 className="card-title">Quick Actions</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <Link to="/voting" className="btn btn-primary" style={{ justifyContent: 'space-between' }}>
                  <span>Vote Calculator</span>
                  <Icons.Voting />
                </Link>
                <Link to="/history" className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
                  <span>Your Vote History ({voteCount})</span>
                  <Icons.History />
                </Link>
                <Link to="/settings" className="btn btn-secondary" style={{ justifyContent: 'space-between' }}>
                  <span>Profile &amp; Settings</span>
                  <Icons.Settings />
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
