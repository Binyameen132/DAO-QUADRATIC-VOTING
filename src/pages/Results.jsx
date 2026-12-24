import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Card } from '../components/common/UI';
import { SAMPLE_PROPOSALS } from '../data/mockData';

export default function Results() {
  const [selectedId, setSelectedId] = useState(SAMPLE_PROPOSALS[0].id);
  const proposal = SAMPLE_PROPOSALS.find((p) => p.id === selectedId) || SAMPLE_PROPOSALS[0];

  const maxVotes = Math.max(1, ...proposal.options.map((o) => o.votes));
  const winningOption = [...proposal.options].sort((a, b) => b.votes - a.votes)[0];

  return (
    <DashboardLayout
      title="Results"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Results' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <Card>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-4)' }}>
            <div>
              <label htmlFor="results-prop-select" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                Select Proposal
              </label>
              <select
                id="results-prop-select"
                className="form-select"
                style={{ marginTop: 'var(--space-2)', minWidth: '280px' }}
                value={proposal.id}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                {SAMPLE_PROPOSALS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.title}
                  </option>
                ))}
              </select>
            </div>
            <Badge variant="neutral">Sample Data (Fenwick Tree in Prompt 3)</Badge>
          </div>
        </Card>

        <div className="grid-3">
          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Total Votes Cast</div>
            <div className="tabular" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
              {proposal.totalVotesCast}
            </div>
          </Card>
          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Total Credits Spent</div>
            <div className="tabular" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)', color: 'var(--accent-purple)' }}>
              {proposal.totalCreditsSpent}
            </div>
          </Card>
          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Voter Turnout</div>
            <div className="tabular" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)', color: 'var(--accent-blue)' }}>
              {Math.round((proposal.totalVoters / proposal.eligibleVoters) * 100)}%
            </div>
          </Card>
        </div>

        <Card>
          <div className="card-header">
            <div>
              <h2 className="card-title">Option-Wise Distribution</h2>
              <p className="card-subtitle">{proposal.title}</p>
            </div>
            {winningOption && winningOption.votes > 0 && (
              <Badge variant="active">Leading: {winningOption.label}</Badge>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {proposal.options.map((opt) => {
              const isWinner = winningOption?.id === opt.id && opt.votes > 0;
              const widthPct = Math.round((opt.votes / maxVotes) * 100);
              return (
                <div key={opt.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: 'var(--text-sm)' }}>
                    <span style={{ fontWeight: isWinner ? 600 : 400 }}>{opt.label}</span>
                    <span className="tabular mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                      {opt.votes} votes · {opt.credits} credits
                    </span>
                  </div>
                  <div className="meter-track" style={{ height: '12px' }}>
                    <div
                      className={`meter-fill ${isWinner ? 'success' : ''}`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
