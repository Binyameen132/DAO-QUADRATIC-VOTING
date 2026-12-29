import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Skeleton } from '../components/common/UI';
import { Icons } from '../components/common/Icons';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { proposalService } from '../services/proposalService';
import { votingService } from '../services/votingService';
import {
  calculateRemainingCredits,
  calculateVoteCost,
  calculateVotingSummary,
  validateVoteAllocation,
} from '../algorithms/quadraticVoting';

export default function Voting() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [activeProposals, setActiveProposals] = useState([]);
  const [credits, setCredits] = useState({ total_credits: 0, used_credits: 0 });
  const [selectedId, setSelectedId] = useState(searchParams.get('proposal') || '');
  const [allocations, setAllocations] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [receipt, setReceipt] = useState(null);

  const loadVotingData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const [propsData, creditsData] = await Promise.all([
        proposalService.listProposals(),
        votingService.getMyCredits(user.id),
      ]);
      const active = propsData.filter((p) => p.status === 'Active');
      setActiveProposals(active);
      setCredits(creditsData);
      if (active.length > 0 && !active.some((p) => p.id === selectedId)) {
        setSelectedId(active[0].id);
      }
    } catch {
      setError('Unable to load active proposals or credit balance.');
    } finally {
      setLoading(false);
    }
  }, [user?.id, selectedId]);

  useEffect(() => {
    loadVotingData();
  }, [loadVotingData]);

  const proposal = activeProposals.find((p) => p.id === selectedId) || activeProposals[0];
  const availableCredits = Math.max(0, credits.total_credits - credits.used_credits);

  const summary = useMemo(() => calculateVotingSummary(allocations), [allocations]);
  const previewCost = summary.totalCost;
  const remainingPreview = calculateRemainingCredits(availableCredits, previewCost);
  const allocationCheck = useMemo(
    () => validateVoteAllocation(allocations, availableCredits),
    [allocations, availableCredits]
  );

  const updateVotes = (optionId, delta) => {
    setAllocations((prev) => {
      const current = prev[optionId] || 0;
      const next = Math.max(0, Math.min(10, current + delta));
      const candidate = { ...prev, [optionId]: next };
      const check = validateVoteAllocation(candidate, availableCredits);
      if (!check.valid) {
        addToast(check.error, 'warning');
        return prev;
      }
      return candidate;
    });
  };

  return (
    <DashboardLayout
      title="Voting"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Voting' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {error ? (
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-danger)', fontSize: 'var(--text-sm)' }}>{error}</span>
              <Button variant="secondary" size="sm" onClick={loadVotingData}>Try again</Button>
            </div>
          </Card>
        ) : loading ? (
          <Skeleton height="240px" />
        ) : activeProposals.length === 0 ? (
          <EmptyState
            icon={<Icons.Voting width={32} height={32} />}
            title="No active proposals"
            description="There are currently no active proposals open for voting."
            action={<Link to="/proposals" className="btn btn-secondary">Browse Proposals</Link>}
          />
        ) : (
          <>
            <Card>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    Select Active Proposal
                  </div>
                  <select
                    className="form-select"
                    style={{ marginTop: 'var(--space-2)', minWidth: '280px' }}
                    value={proposal?.id || ''}
                    onChange={(e) => {
                      setSelectedId(e.target.value);
                      setAllocations({});
                    }}
                    aria-label="Select active proposal"
                  >
                    {activeProposals.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
                <Badge variant="warning">Preview, not submitted</Badge>
              </div>
            </Card>

            {proposal && (
              <div className="voting-split">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                  <Card>
                    <div className="card-header">
                      <h2 className="card-title">{proposal.title}</h2>
                      <Badge variant="active">Active</Badge>
                    </div>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                      {proposal.description}
                    </p>
                  </Card>

                  {(proposal.proposal_options || []).map((opt) => {
                    const votes = allocations[opt.id] || 0;
                    const cost = calculateVoteCost(votes);
                    const nextCostDelta = calculateVoteCost(votes + 1) - cost;
                    return (
                      <Card key={opt.id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                          <div>
                            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>{opt.option_text}</h3>
                            <div className="mono tabular" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '4px' }}>
                              {votes}² = {cost} credits
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => updateVotes(opt.id, -1)}
                              disabled={votes === 0}
                            >
                              −
                            </Button>
                            <span className="tabular mono" style={{ minWidth: '36px', textAlign: 'center', fontWeight: 600 }}>
                              {votes}
                            </span>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => updateVotes(opt.id, 1)}
                              disabled={remainingPreview < nextCostDelta}
                            >
                              +
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>

                <div className="sticky-panel">
                  <Card>
                    <div className="card-header">
                      <h2 className="card-title">Credit Summary</h2>
                      <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-purple)' }}>
                        Preview, not submitted
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Available Credits</span>
                        <span className="tabular mono">{availableCredits}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Preview Cost</span>
                        <span className="tabular mono" style={{ color: 'var(--accent-blue)' }}>{previewCost}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)', fontWeight: 600 }}>
                        <span>Remaining</span>
                        <span className="tabular mono">{remainingPreview}</span>
                      </div>

                      <div className="meter-track">
                        <div
                          className="meter-fill"
                          style={{ width: `${availableCredits > 0 ? Math.min(100, (previewCost / availableCredits) * 100) : 0}%` }}
                        />
                      </div>

                      {!allocationCheck.valid && (
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-danger)' }}>
                          {allocationCheck.error}
                        </div>
                      )}

                      <Button
                        style={{ width: '100%', marginTop: 'var(--space-4)' }}
                        disabled={summary.totalVotes === 0 || !allocationCheck.valid || submitting}
                        onClick={() => setConfirmOpen(true)}
                      >
                        {submitting ? 'Submitting Ballot...' : `Submit Ballot (${summary.totalVotes} votes)`}
                      </Button>
                      {receipt && (
                        <div
                          style={{
                            marginTop: 'var(--space-3)',
                            padding: 'var(--space-3)',
                            backgroundColor: 'var(--color-success-subtle)',
                            border: '1px solid rgba(34, 197, 94, 0.35)',
                            borderRadius: 'var(--radius-control)',
                            fontSize: 'var(--text-xs)',
                          }}
                        >
                          <div style={{ fontWeight: 600, color: 'var(--color-success)' }}>Ballot Confirmed</div>
                          <div className="mono" style={{ marginTop: '4px' }}>
                            Spent: {receipt.total_cost} · Remaining: {receipt.remaining_credits}
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={async () => {
          setConfirmOpen(false);
          setSubmitting(true);
          try {
            const payload = Object.entries(allocations)
              .filter(([, v]) => v > 0)
              .map(([option_id, vote_count]) => ({ option_id, vote_count }));
            const res = await votingService.submitVote({
              requestId,
              proposalId: proposal.id,
              allocations: payload,
            });
            setReceipt(res);
            setAllocations({});
            setRequestId(crypto.randomUUID());
            await loadVotingData();
            addToast('Vote submitted and recorded in PostgreSQL!', 'success');
          } catch (err) {
            addToast(err?.message || 'Vote submission failed.', 'danger');
          } finally {
            setSubmitting(false);
          }
        }}
        title="Confirm Quadratic Ballot"
        message={`You are submitting ${summary.totalVotes} votes for ${previewCost} credits (${remainingPreview} credits will remain). Votes cannot be changed after submission.`}
        confirmLabel="Confirm & Submit"
      />
    </DashboardLayout>
  );
}
