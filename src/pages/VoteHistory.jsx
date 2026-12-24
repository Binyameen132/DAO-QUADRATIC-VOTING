import React, { useMemo, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Card, EmptyState, HashDisplay } from '../components/common/UI';
import { Icons } from '../components/common/Icons';
import { SAMPLE_VOTE_HISTORY } from '../data/mockData';

export default function VoteHistory() {
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  const rows = useMemo(() => {
    return SAMPLE_VOTE_HISTORY.filter(
      (r) =>
        r.id.toLowerCase().includes(search.toLowerCase()) ||
        r.proposalTitle.toLowerCase().includes(search.toLowerCase()) ||
        r.option.toLowerCase().includes(search.toLowerCase())
    ).sort((a, b) =>
      sortOrder === 'newest'
        ? b.submittedAt.localeCompare(a.submittedAt)
        : a.submittedAt.localeCompare(b.submittedAt)
    );
  }, [search, sortOrder]);

  return (
    <DashboardLayout
      title="Vote History"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Vote History' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <Card>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', justifyContent: 'space-between' }}>
            <input
              type="search"
              className="form-input"
              style={{ maxWidth: '320px' }}
              placeholder="Search by vote ID, proposal, or option..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search vote history"
            />
            <select
              className="form-select"
              style={{ maxWidth: '180px' }}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              aria-label="Sort vote history"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
            </select>
          </div>
        </Card>

        {rows.length === 0 ? (
          <EmptyState
            icon={<Icons.History width={32} height={32} />}
            title="No vote records found"
            description="No sample vote records match your search."
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vote ID</th>
                  <th>Proposal</th>
                  <th>Selected Option</th>
                  <th>Votes</th>
                  <th>Cost</th>
                  <th>Date</th>
                  <th>Hash</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td data-label="Vote ID" className="mono">{row.id}</td>
                    <td data-label="Proposal">{row.proposalId}</td>
                    <td data-label="Option">{row.option}</td>
                    <td data-label="Votes" className="tabular">{row.votes}</td>
                    <td data-label="Cost" className="tabular">{row.creditCost}</td>
                    <td data-label="Date" className="tabular">{row.submittedAt}</td>
                    <td data-label="Hash"><HashDisplay hash={row.sampleHash} /></td>
                    <td data-label="Status"><Badge variant="neutral">{row.status}</Badge></td>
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
