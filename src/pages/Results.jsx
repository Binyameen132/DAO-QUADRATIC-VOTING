import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, EmptyState, Skeleton } from '../components/common/UI';
import { Icons } from '../components/common/Icons';
import { proposalService } from '../services/proposalService';
import { votingService } from '../services/votingService';
import { FenwickTree } from '../algorithms/fenwickTree';

export default function Results() {
  const [proposals, setProposals] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProposals = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await proposalService.listProposals();
      setProposals(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
      }
    } catch {
      setError('Unable to load proposals.');
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadProposals();
  }, [loadProposals]);

  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    async function loadResults() {
      try {
        const data = await votingService.getProposalResults(selectedId);
        if (!cancelled) setResults(data);
      } catch {
        if (!cancelled) setResults(null);
      }
    }
    loadResults();
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const options = results?.options || [];
  const bit = new FenwickTree(options.length);
  if (options.length > 0) {
    bit.build(options.map((o) => o.votes));
  }
  const totalVotes = bit.getTotal();
  const totalCredits = options.reduce((sum, o) => sum + o.credits, 0);
  const maxVotes = Math.max(1, ...options.map((o) => o.votes));
  const winningOption = [...options].sort((a, b) => b.votes - a.votes)[0];

  return (
    <DashboardLayout
      title="Results"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Results' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {error ? (
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-danger)', fontSize: 'var(--text-sm)' }}>{error}</span>
              <Button variant="secondary" size="sm" onClick={loadProposals}>Try again</Button>
            </div>
          </Card>
        ) : loading ? (
          <Skeleton height="220px" />
        ) : proposals.length === 0 ? (
          <EmptyState
            icon={<Icons.Results width={32} height={32} />}
            title="No proposals available"
            description="Once proposals are created and votes are committed, results will appear here."
            action={<Link to="/proposals" className="btn btn-secondary">Browse Proposals</Link>}
          />
        ) : (
          <>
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
                    value={selectedId}
                    onChange={(e) => setSelectedId(e.target.value)}
                  >
                    {proposals.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
                <Badge variant={results?.is_final ? 'active' : 'warning'}>
                  {results?.is_final ? 'Final' : 'Provisional'}
                </Badge>
              </div>
            </Card>

            <div className="grid-2">
              <Card>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Total Committed Votes</div>
                <div className="tabular" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
                  {totalVotes}
                </div>
              </Card>
              <Card>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Total Credits Spent</div>
                <div className="tabular" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)', color: 'var(--accent-purple)' }}>
                  {totalCredits}
                </div>
              </Card>
            </div>

            <Card>
              <div className="card-header">
                <div>
                  <h2 className="card-title">Option-Wise Distribution</h2>
                  <p className="card-subtitle">{results?.title || 'Loading...'}</p>
                </div>
                {winningOption && winningOption.votes > 0 && (
                  <Badge variant="active">Leading: {winningOption.label}</Badge>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {options.map((opt) => {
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
                        <div className={`meter-fill ${isWinner ? 'success' : ''}`} style={{ width: `${widthPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
