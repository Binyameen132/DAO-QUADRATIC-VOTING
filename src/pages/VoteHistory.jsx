import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, EmptyState, Skeleton } from '../components/common/UI';
import { Icons } from '../components/common/Icons';
import { useAuth } from '../context/AuthContext';
import { votingService } from '../services/votingService';

export default function VoteHistory() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const data = await votingService.getMyVoteHistory(user.id);
      setRecords(data);
    } catch {
      setError('Unable to load your vote history.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return (
    <DashboardLayout
      title="Vote History"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Vote History' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {error ? (
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-danger)', fontSize: 'var(--text-sm)' }}>{error}</span>
              <Button variant="secondary" size="sm" onClick={loadHistory}>Try again</Button>
            </div>
          </Card>
        ) : loading ? (
          <Skeleton height="200px" />
        ) : records.length === 0 ? (
          <EmptyState
            icon={<Icons.History width={32} height={32} />}
            title="No votes submitted yet"
            description="Your officially submitted quadratic ballots will appear here once vote submission is enabled in Prompt 4."
            action={<Link to="/proposals" className="btn btn-secondary">Browse Proposals</Link>}
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Proposal</th>
                  <th>Option</th>
                  <th>Votes</th>
                  <th>Credit Cost</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((row) => (
                  <tr key={row.id}>
                    <td data-label="Proposal">{row.proposals?.title || row.proposal_id}</td>
                    <td data-label="Option">{row.proposal_options?.option_text || row.option_id}</td>
                    <td data-label="Votes" className="tabular">{row.vote_count}</td>
                    <td data-label="Cost" className="tabular">{row.credit_cost}</td>
                    <td data-label="Date" className="tabular">{new Date(row.created_at).toLocaleString()}</td>
                    <td data-label="Status"><Badge variant="neutral">Recorded</Badge></td>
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
