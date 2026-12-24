import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, ConfirmDialog } from '../components/common/UI';
import { SAMPLE_PROPOSALS } from '../data/mockData';
import { useToast } from '../context/ToastContext';

export default function Voting() {
  const [searchParams] = useSearchParams();
  const { addToast } = useToast();

  const activeProposals = SAMPLE_PROPOSALS.filter((p) => p.status === 'Active');
  const initialId = searchParams.get('proposal') || activeProposals[0]?.id;
  const [selectedId, setSelectedId] = useState(initialId);
  const proposal = activeProposals.find((p) => p.id === selectedId) || activeProposals[0];

  const [allocations, setAllocations] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);

  const availableCredits = proposal?.creditBudget || 100;

  // Temporary UI-only quadratic cost preview (authoritative validation in Prompt 3 & 4)
  const usedCredits = useMemo(() => {
    return Object.values(allocations).reduce((sum, v) => sum + v * v, 0);
  }, [allocations]);

  const remainingCredits = availableCredits - usedCredits;
  const totalVotes = Object.values(allocations).reduce((sum, v) => sum + v, 0);

  const updateVotes = (optionId, delta) => {
    setAllocations((prev) => {
      const current = prev[optionId] || 0;
      const next = Math.max(0, Math.min(10, current + delta));
      const nextCost = usedCredits - current * current + next * next;
      if (nextCost > availableCredits) {
        addToast('Insufficient voting credits for that allocation.', 'warning');
        return prev;
      }
      return { ...prev, [optionId]: next };
    });
  };

  const handleConfirmVote = () => {
    setConfirmOpen(false);
    addToast(
      'Ballot preview recorded in UI. Server-side validation & Merkle proof generation will be connected in Prompt 4.',
      'info'
    );
  };

  return (
    <DashboardLayout
      title="Voting"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Voting' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <Card>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                Select Active Proposal
              </div>
              <select
                className="form-select"
                style={{ marginTop: 'var(--space-2)', minWidth: '280px' }}
                value={proposal?.id}
                onChange={(e) => {
                  setSelectedId(e.target.value);
                  setAllocations({});
                }}
                aria-label="Select active proposal"
              >
                {activeProposals.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.title}
                  </option>
                ))}
              </select>
            </div>
            <Badge variant="warning">UI Preview Calculator (Cost = Votes²)</Badge>
          </div>
        </Card>

        {proposal && (
          <div className="voting-split">
            {/* Left: Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <Card>
                <div className="card-header">
                  <div>
                    <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      {proposal.id}
                    </span>
                    <h2 className="card-title" style={{ marginTop: '4px' }}>
                      {proposal.title}
                    </h2>
                  </div>
                  <Badge variant="active">Active</Badge>
                </div>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                  {proposal.description}
                </p>
              </Card>

              {proposal.options.map((opt) => {
                const votes = allocations[opt.id] || 0;
                const cost = votes * votes;
                return (
                  <Card key={opt.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                      <div>
                        <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>{opt.label}</h3>
                        <div className="mono tabular" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '4px' }}>
                          {votes} votes → {cost} credits ({votes}²)
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => updateVotes(opt.id, -1)}
                          disabled={votes === 0}
                          aria-label={`Decrease votes for ${opt.label}`}
                        >
                          −
                        </Button>
                        <span
                          className="tabular mono"
                          style={{
                            minWidth: '36px',
                            textAlign: 'center',
                            fontWeight: 600,
                            fontSize: 'var(--text-base)',
                          }}
                        >
                          {votes}
                        </span>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => updateVotes(opt.id, 1)}
                          disabled={remainingCredits < (votes + 1) * (votes + 1) - cost}
                          aria-label={`Increase votes for ${opt.label}`}
                        >
                          +
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Right: Sticky Credit Summary */}
            <div className="sticky-panel">
              <Card>
                <div className="card-header">
                  <h2 className="card-title">Credit Summary</h2>
                  <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-purple)' }}>
                    Cost = Votes²
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Available Credits</span>
                    <span className="tabular mono">{availableCredits}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Used Credits</span>
                    <span className="tabular mono" style={{ color: 'var(--accent-blue)' }}>{usedCredits}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)', fontWeight: 600 }}>
                    <span>Remaining Credits</span>
                    <span className="tabular mono" style={{ color: remainingCredits < 10 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                      {remainingCredits}
                    </span>
                  </div>

                  <div className="meter-track" style={{ marginTop: 'var(--space-1)' }}>
                    <div
                      className={`meter-fill ${remainingCredits === 0 ? 'danger' : ''}`}
                      style={{ width: `${Math.min(100, (usedCredits / availableCredits) * 100)}%` }}
                    />
                  </div>

                  {/* Cost progression visual */}
                  <div style={{ marginTop: 'var(--space-4)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-2)' }}>
                      Quadratic Cost Progression (1, 4, 9, 16, 25)
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--space-2)', height: '54px' }}>
                      {[1, 2, 3, 4, 5].map((v) => {
                        const c = v * v;
                        return (
                          <div key={v} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                            <div
                              style={{
                                width: '100%',
                                height: `${Math.max(6, (c / 25) * 36)}px`,
                                backgroundColor: 'var(--accent-purple)',
                                borderRadius: '4px 4px 0 0',
                                opacity: 0.85,
                              }}
                            />
                            <span className="mono" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                              {c}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <Button
                    style={{ width: '100%', marginTop: 'var(--space-4)' }}
                    disabled={totalVotes === 0}
                    onClick={() => setConfirmOpen(true)}
                  >
                    Submit Ballot ({totalVotes} votes)
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmVote}
        title="Confirm Quadratic Ballot"
        message={`You are allocating ${totalVotes} votes for a total cost of ${usedCredits} credits on ${proposal?.id}. In Prompt 4, this will be validated by the Supabase Edge Function.`}
        confirmLabel="Confirm Ballot"
      />
    </DashboardLayout>
  );
}
