import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, HashDisplay, Modal } from '../components/common/UI';
import { SAMPLE_MERKLE_ROOT, SAMPLE_VOTE_HISTORY } from '../data/mockData';

export default function AuditCenter() {
  const [inspectedRecord, setInspectedRecord] = useState(null);

  return (
    <DashboardLayout
      title="Audit Center"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Audit Center' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div className="grid-3">
          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Sample Records</div>
            <div className="tabular" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginTop: 'var(--space-2)' }}>
              {SAMPLE_VOTE_HISTORY.length}
            </div>
          </Card>
          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Audit Status</div>
            <div style={{ marginTop: 'var(--space-2)' }}>
              <Badge variant="neutral">Not yet verified (Sample Data)</Badge>
            </div>
          </Card>
          <Card>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Sample Merkle Root</div>
            <div style={{ marginTop: 'var(--space-2)' }}>
              <HashDisplay hash={SAMPLE_MERKLE_ROOT} />
            </div>
          </Card>
        </div>

        <Card>
          <div className="card-header">
            <div>
              <h2 className="card-title">Vote Records Ledger (Sample)</h2>
              <p className="card-subtitle">
                Cryptographic audit evidence will be populated once Merkle Tree &amp; Edge Functions are connected.
              </p>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Record ID</th>
                  <th>Proposal</th>
                  <th>Record Hash</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_VOTE_HISTORY.map((rec) => (
                  <tr key={rec.id}>
                    <td data-label="Record ID" className="mono">{rec.id}</td>
                    <td data-label="Proposal">{rec.proposalId}</td>
                    <td data-label="Record Hash"><HashDisplay hash={rec.sampleHash} /></td>
                    <td data-label="Status"><Badge variant="neutral">{rec.status}</Badge></td>
                    <td data-label="Action">
                      <Button variant="secondary" size="sm" onClick={() => setInspectedRecord(rec)}>
                        Inspect
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Modal
        isOpen={Boolean(inspectedRecord)}
        onClose={() => setInspectedRecord(null)}
        title={`Inspect Record ${inspectedRecord?.id || ''}`}
        footer={
          <Button variant="secondary" onClick={() => setInspectedRecord(null)}>
            Close
          </Button>
        }
      >
        {inspectedRecord && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', fontSize: 'var(--text-sm)' }}>
            <div><strong>Proposal:</strong> {inspectedRecord.proposalTitle}</div>
            <div><strong>Option:</strong> {inspectedRecord.option}</div>
            <div><strong>Votes / Cost:</strong> {inspectedRecord.votes} votes ({inspectedRecord.creditCost} credits)</div>
            <div><strong>Submitted:</strong> {inspectedRecord.submittedAt}</div>
            <div>
              <strong>Sample Hash:</strong>
              <div style={{ marginTop: '6px' }}>
                <HashDisplay hash={inspectedRecord.sampleHash} start={14} end={10} />
              </div>
            </div>
            <div>
              <strong>Verification:</strong> <Badge variant="neutral">{inspectedRecord.status}</Badge>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
