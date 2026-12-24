import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, HashDisplay } from '../components/common/UI';
import { SAMPLE_MERKLE_ROOT, SAMPLE_VOTE_HISTORY } from '../data/mockData';
import { useToast } from '../context/ToastContext';

export default function Verification() {
  const { addToast } = useToast();
  const [selectedVoteId, setSelectedVoteId] = useState(SAMPLE_VOTE_HISTORY[0].id);
  const selectedRecord = SAMPLE_VOTE_HISTORY.find((v) => v.id === selectedVoteId) || SAMPLE_VOTE_HISTORY[0];

  const handleCheck = (e) => {
    e.preventDefault();
    addToast(
      'Cryptographic Merkle proof verification will be implemented in Prompt 3 & Prompt 4.',
      'info'
    );
  };

  return (
    <DashboardLayout
      title="Verification"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Verification' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <Card>
          <div className="card-header">
            <div>
              <h2 className="card-title">Current Epoch Merkle Root (Sample)</h2>
              <p className="card-subtitle">
                Real SHA-256 Merkle Root construction will be connected in Prompt 3 &amp; 4.
              </p>
            </div>
            <Badge variant="neutral">Not yet verified</Badge>
          </div>
          <HashDisplay hash={SAMPLE_MERKLE_ROOT} start={16} end={12} />
        </Card>

        <Card>
          <div className="card-header">
            <h2 className="card-title">Verify Vote Record Inclusion</h2>
          </div>
          <form onSubmit={handleCheck} style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: 1, minWidth: '240px' }}>
              <label htmlFor="verify-select" className="form-label">Select Sample Vote Record</label>
              <select
                id="verify-select"
                className="form-select"
                value={selectedVoteId}
                onChange={(e) => setSelectedVoteId(e.target.value)}
              >
                {SAMPLE_VOTE_HISTORY.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.id} — {v.proposalId} ({v.votes} votes)
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit">Inspect Proof Path</Button>
          </form>

          <div className="grid-2" style={{ marginTop: 'var(--space-6)' }}>
            <div style={{ padding: 'var(--space-4)', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-control)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>1. Selected Vote Record</div>
              <div style={{ fontWeight: 600, marginTop: '4px' }}>{selectedRecord.id}</div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: '4px' }}>
                {selectedRecord.option} ({selectedRecord.votes} votes / {selectedRecord.creditCost} credits)
              </div>
            </div>

            <div style={{ padding: 'var(--space-4)', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-control)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>2. Sample Record Hash</div>
              <div style={{ marginTop: '8px' }}>
                <HashDisplay hash={selectedRecord.sampleHash} />
              </div>
            </div>

            <div style={{ padding: 'var(--space-4)', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-control)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>3. Merkle Proof Siblings</div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Pending Prompt 3 &amp; 4 implementation. No fake proofs generated.
              </div>
            </div>

            <div style={{ padding: 'var(--space-4)', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-control)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>4. Verification Status</div>
              <div style={{ marginTop: '8px' }}>
                <Badge variant="neutral">Not yet verified</Badge>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
