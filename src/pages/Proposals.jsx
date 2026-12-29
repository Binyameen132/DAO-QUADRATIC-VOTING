import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, EmptyState, Skeleton } from '../components/common/UI';
import { Icons } from '../components/common/Icons';
import { proposalService } from '../services/proposalService';

const STATUS_BADGE = {
  Draft: 'neutral',
  Active: 'active',
  Passed: 'purple',
  Rejected: 'warning',
  Closed: 'closed',
};

export default function Proposals() {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const loadProposals = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await proposalService.listProposals();
      setProposals(data);
    } catch {
      setError('Failed to load proposals from Supabase.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProposals();
  }, [loadProposals]);

  const filtered = useMemo(() => {
    return proposals
      .filter((p) => {
        const matchesSearch =
          p.title.toLowerCase().includes(search.toLowerCase()) ||
          p.category.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return b.created_at.localeCompare(a.created_at);
        return a.end_at.localeCompare(b.end_at);
      });
  }, [proposals, search, statusFilter, sortBy]);

  return (
    <DashboardLayout
      title="Proposals"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Proposals' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <Card>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center' }}>
            <input
              type="search"
              className="form-input"
              style={{ maxWidth: '280px' }}
              placeholder="Search proposals by title or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search proposals"
            />
            <select
              className="form-select"
              style={{ maxWidth: '160px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
              <option value="Passed">Passed</option>
              <option value="Rejected">Rejected</option>
              <option value="Closed">Closed</option>
            </select>
            <select
              className="form-select"
              style={{ maxWidth: '180px' }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort proposals"
            >
              <option value="newest">Sort: Newest</option>
              <option value="deadline">Sort: Deadline</option>
            </select>
          </div>
        </Card>

        {error ? (
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-danger)', fontSize: 'var(--text-sm)' }}>{error}</span>
              <Button variant="secondary" size="sm" onClick={loadProposals}>
                Try again
              </Button>
            </div>
          </Card>
        ) : loading ? (
          <div className="grid-2">
            <Skeleton height="200px" />
            <Skeleton height="200px" />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Icons.Proposals width={32} height={32} />}
            title="No proposals found"
            description="No proposals match your current filter, or none have been published yet."
            action={
              (search || statusFilter !== 'All') && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('All');
                  }}
                >
                  Reset Filters
                </Button>
              )
            }
          />
        ) : (
          <div className="grid-2">
            {filtered.map((p) => (
              <Card key={p.id} interactive style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 'var(--space-4)' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      {p.category}
                    </span>
                    <Badge variant={STATUS_BADGE[p.status] || 'neutral'}>{p.status}</Badge>
                  </div>
                  <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginTop: 'var(--space-2)' }}>
                    {p.title}
                  </h2>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
                    {p.description}
                  </p>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    <span>{p.proposal_options?.length || 0} options</span>
                    <span>Ends: {new Date(p.end_at).toLocaleDateString()}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
                    <Link to={`/proposals/${p.id}`} className="btn btn-secondary btn-sm">
                      View Details
                    </Link>
                    {p.status === 'Active' && (
                      <Link to={`/voting?proposal=${p.id}`} className="btn btn-primary btn-sm">
                        Vote
                      </Link>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
