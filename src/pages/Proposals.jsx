import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, EmptyState, Modal } from '../components/common/UI';
import { Icons } from '../components/common/Icons';
import { SAMPLE_PROPOSALS } from '../data/mockData';
import { useToast } from '../context/ToastContext';

const STATUS_BADGE = {
  Active: 'active',
  Upcoming: 'upcoming',
  Closed: 'closed',
};

export default function Proposals() {
  const { addToast } = useToast();
  const [proposals, setProposals] = useState(SAMPLE_PROPOSALS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    creditBudget: '100',
  });
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    return proposals
      .filter((p) => {
        const matchesSearch =
          p.title.toLowerCase().includes(search.toLowerCase()) ||
          p.id.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
        if (sortBy === 'deadline') return a.deadline.localeCompare(b.deadline);
        return b.totalVoters - a.totalVoters;
      });
  }, [proposals, search, statusFilter, sortBy]);

  const validateAndCreate = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.title.trim() || form.title.trim().length < 6) {
      nextErrors.title = 'Title must be at least 6 characters.';
    }
    if (!form.description.trim() || form.description.trim().length < 15) {
      nextErrors.description = 'Description must be at least 15 characters.';
    }
    if (!form.startDate) nextErrors.startDate = 'Start date is required.';
    if (!form.endDate) nextErrors.endDate = 'End date is required.';
    if (form.startDate && form.endDate && form.endDate <= form.startDate) {
      nextErrors.endDate = 'End date must be after start date.';
    }
    const budget = Number(form.creditBudget);
    if (!budget || budget < 10 || budget > 1000) {
      nextErrors.creditBudget = 'Credit budget must be between 10 and 1000.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const newProposal = {
      id: `PROP-2026-0${proposals.length + 1}`,
      title: form.title.trim(),
      description: form.description.trim(),
      creator: 'Local Preview',
      createdAt: form.startDate,
      deadline: form.endDate,
      status: 'Upcoming',
      creditBudget: budget,
      totalVoters: 0,
      eligibleVoters: 200,
      totalVotesCast: 0,
      totalCreditsSpent: 0,
      options: [
        { id: `opt-new-1`, label: 'Approve Proposal', votes: 0, credits: 0 },
        { id: `opt-new-2`, label: 'Reject Proposal', votes: 0, credits: 0 },
      ],
    };

    setProposals((prev) => [newProposal, ...prev]);
    setIsCreateOpen(false);
    setForm({ title: '', description: '', startDate: '', endDate: '', creditBudget: '100' });
    addToast('Proposal added to temporary frontend state (DB persistence in Prompt 2).', 'success');
  };

  return (
    <DashboardLayout
      title="Proposals"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Proposals' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {/* Toolbar */}
        <Card>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', flex: 1 }}>
              <input
                type="search"
                className="form-input"
                style={{ maxWidth: '280px' }}
                placeholder="Search proposals by title or ID..."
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
                <option value="Upcoming">Upcoming</option>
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
                <option value="participation">Sort: Most Voters</option>
              </select>
            </div>
            <Button onClick={() => setIsCreateOpen(true)}>
              <Icons.Plus />
              Create Proposal
            </Button>
          </div>
        </Card>

        {/* Grid */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Icons.Proposals width={32} height={32} />}
            title="No matching proposals"
            description="Try adjusting your search query or status filter."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('All');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="grid-2">
            {filtered.map((p) => {
              const pct = Math.round((p.totalVoters / p.eligibleVoters) * 100);
              return (
                <Card key={p.id} interactive style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 'var(--space-4)' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        {p.id}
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '6px' }}>
                      <span>Creator: <span className="mono">{p.creator}</span></span>
                      <span>Deadline: {p.deadline}</span>
                    </div>
                    <div className="meter-track">
                      <div className="meter-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-4)' }}>
                      <span className="tabular" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                        {p.totalVoters}/{p.eligibleVoters} voters ({pct}%)
                      </span>
                      <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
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
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Governance Proposal"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="create-proposal-form">
              Submit Proposal
            </Button>
          </>
        }
      >
        <form id="create-proposal-form" onSubmit={validateAndCreate} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="form-group">
            <label htmlFor="prop-title" className="form-label">Proposal Title</label>
            <input
              id="prop-title"
              className={`form-input ${errors.title ? 'has-error' : ''}`}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Fund Open-Source Security Audits"
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="prop-desc" className="form-label">Description</label>
            <textarea
              id="prop-desc"
              className={`form-textarea ${errors.description ? 'has-error' : ''}`}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the proposal objectives and expected impact..."
            />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="prop-start" className="form-label">Voting Start Date</label>
              <input
                id="prop-start"
                type="date"
                className={`form-input ${errors.startDate ? 'has-error' : ''}`}
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
              {errors.startDate && <span className="form-error">{errors.startDate}</span>}
            </div>
            <div className="form-group">
              <label htmlFor="prop-end" className="form-label">Voting End Date</label>
              <input
                id="prop-end"
                type="date"
                className={`form-input ${errors.endDate ? 'has-error' : ''}`}
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
              {errors.endDate && <span className="form-error">{errors.endDate}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="prop-budget" className="form-label">Voting Credit Budget</label>
            <input
              id="prop-budget"
              type="number"
              className={`form-input ${errors.creditBudget ? 'has-error' : ''}`}
              value={form.creditBudget}
              onChange={(e) => setForm({ ...form, creditBudget: e.target.value })}
            />
            {errors.creditBudget && <span className="form-error">{errors.creditBudget}</span>}
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
