import React, { useCallback, useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, EmptyState, HashDisplay, Skeleton } from '../components/common/UI';
import { Icons } from '../components/common/Icons';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { votingService } from '../services/votingService';
import { verificationService } from '../services/verificationService';

export default function Verification() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [history, setHistory] = useState([]);
  const [batches, setBatches] = useState([]);
  const [selectedRecordId, setSelectedRecordId] = useState('');
  const [proofData, setProofData] = useState(null);
  const [verifyResult, setVerifyResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [h, b] = await Promise.all([
        votingService.getMyVoteHistory(user.id),
        verificationService.listMerkleBatches(),
      ]);
      setHistory(h);
      setBatches(b);
      if (h.length > 0 && !selectedRecordId) {
        setSelectedRecordId(h[0].id);
      }
    } catch {
      addToast('Unable to load verification records.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [user?.id, selectedRecordId, addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedRecord = history.find((r) => r.id === selectedRecordId);

  const handleGenerateAndVerify = async () => {
    if (!selectedRecord) return;
    setWorking(true);
    setVerifyResult(null);
    try {
      const generated = await verificationService.generateProof(
        selectedRecord.proposal_id,
        selectedRecord.id
      );
      setProofData(generated);
      const verified = await verificationService.verifyProof({
        batchId: generated.batch_id,
        votingRecordId: selectedRecord.id,
        proof: generated.proof,
      });
      setVerifyResult(verified);
      addToast(verified.verified ? 'Merkle proof verified!' : 'Verification failed.', verified.verified ? 'success' : 'danger');
    } catch (err) {
      addToast(err?.message || 'Unable to generate or verify proof.', 'warning');
    } finally {
      setWorking(false);
    }
  };

  return (
    <DashboardLayout
      title="Verification"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'Verification' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {loading ? (
          <Skeleton height="200px" />
        ) : history.length === 0 ? (
          <EmptyState
            icon={<Icons.Verification width={32} height={32} />}
            title="No committed votes to verify"
            description="Submit a vote on an active proposal first. Once the proposal closes and a Merkle snapshot is finalized, you can verify your inclusion proof here."
          />
        ) : (
          <>
            <Card>
              <div className="card-header">
                <div>
                  <h2 className="card-title">Merkle Inclusion Verification</h2>
                  <p className="card-subtitle">Finalized snapshots: {batches.filter((b) => b.status === 'Finalized').length}</p>
                </div>
                {verifyResult && (
                  <Badge variant={verifyResult.verified ? 'active' : 'warning'}>
                    {verifyResult.verified ? 'Verified' : 'Verification failed'}
                  </Badge>
                )}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'flex-end' }}>
                <div className="form-group" style={{ flex: 1, minWidth: '240px' }}>
                  <label htmlFor="verify-record-select" className="form-label">Select Your Vote Record</label>
                  <select
                    id="verify-record-select"
                    className="form-select"
                    value={selectedRecordId}
                    onChange={(e) => {
                      setSelectedRecordId(e.target.value);
                      setProofData(null);
                      setVerifyResult(null);
                    }}
                  >
                    {history.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.proposals?.title || r.proposal_id} — {r.proposal_options?.option_text || r.option_id} ({r.vote_count} votes)
                      </option>
                    ))}
                  </select>
                </div>
                <Button onClick={handleGenerateAndVerify} disabled={working}>
                  {working ? 'Verifying...' : 'Generate & Verify Proof'}
                </Button>
              </div>
            </Card>

            {proofData && (
              <Card>
                <div className="card-header">
                  <h3 className="card-title">Proof Path &amp; Merkle Root</h3>
                  <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    {proofData.algorithm_version}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  <div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Merkle Root</div>
                    <HashDisplay hash={proofData.merkle_root} start={16} end={12} />
                  </div>
                  <div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '6px' }}>
                      Sibling Hashes (Leaf Index: {proofData.leaf_index})
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                      {proofData.proof.map((step, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                          <Badge variant="neutral">{step.position}</Badge>
                          <HashDisplay hash={step.hash} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
