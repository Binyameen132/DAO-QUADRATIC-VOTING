import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Button, Card, HashDisplay } from '../components/common/UI';
import { FenwickTree } from '../algorithms/fenwickTree';
import { MerkleTree } from '../algorithms/merkleTree';
import { generateMerkleProof, verifyMerkleProof } from '../algorithms/merkleProof';
import { calculateVoteCost, calculateVotingSummary } from '../algorithms/quadraticVoting';

const DEMO_RECORDS = [
  { id: 'v1', proposal_id: 'prop-demo', voter_id: 'voter-1', option_id: 'opt-a', vote_count: 2, credit_cost: 4 },
  { id: 'v2', proposal_id: 'prop-demo', voter_id: 'voter-2', option_id: 'opt-b', vote_count: 3, credit_cost: 9 },
  { id: 'v3', proposal_id: 'prop-demo', voter_id: 'voter-3', option_id: 'opt-a', vote_count: 1, credit_cost: 1 },
];

export default function DSAExplorer() {
  const [activeTab, setActiveTab] = useState('quadratic');
  const [qvAlloc, setQvAlloc] = useState({ optA: 3, optB: 2, optC: 1 });
  const qvSummary = calculateVotingSummary(qvAlloc);

  // Fenwick Tree live demo state
  const [bitValues, setBitValues] = useState([2, 3, 5, 4, 1]);
  const [bitTreeArray, setBitTreeArray] = useState([]);
  const [queryIdx, setQueryIdx] = useState(2);
  const [prefixResult, setPrefixResult] = useState(10);

  useEffect(() => {
    const bit = new FenwickTree();
    bit.build(bitValues);
    setBitTreeArray(bit.tree.slice(1));
    setPrefixResult(bit.query(queryIdx));
  }, [bitValues, queryIdx]);

  // Merkle Tree & Tampering live demo state
  const [merkleRoot, setMerkleRoot] = useState('');
  const [proofSteps, setProofSteps] = useState([]);
  const [validResult, setValidResult] = useState(null);
  const [tamperedResult, setTamperedResult] = useState(null);
  const [computing, setComputing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function runMerkleDemo() {
      setComputing(true);
      const tree = await MerkleTree.fromRecords(DEMO_RECORDS);
      const proof = generateMerkleProof(tree, 1);
      const root = tree.getRoot();
      const isValid = await verifyMerkleProof(DEMO_RECORDS[1], proof, root);
      const tampered = { ...DEMO_RECORDS[1], vote_count: 5, credit_cost: 25 };
      const isTamperedValid = await verifyMerkleProof(tampered, proof, root);

      if (!cancelled) {
        setMerkleRoot(root);
        setProofSteps(proof);
        setValidResult(isValid);
        setTamperedResult(isTamperedValid);
        setComputing(false);
      }
    }
    runMerkleDemo();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DashboardLayout
      title="DSA Explorer"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'DSA Explorer' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div className="tabs" role="tablist" aria-label="DSA Demonstrations">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'quadratic'}
            className={`tab-btn ${activeTab === 'quadratic' ? 'active' : ''}`}
            onClick={() => setActiveTab('quadratic')}
          >
            Quadratic Voting (Live)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'fenwick'}
            className={`tab-btn ${activeTab === 'fenwick' ? 'active' : ''}`}
            onClick={() => setActiveTab('fenwick')}
          >
            Fenwick Tree (Live)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'merkle'}
            className={`tab-btn ${activeTab === 'merkle' ? 'active' : ''}`}
            onClick={() => setActiveTab('merkle')}
          >
            Merkle Tree &amp; Proof (Live)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tamper'}
            className={`tab-btn ${activeTab === 'tamper' ? 'active' : ''}`}
            onClick={() => setActiveTab('tamper')}
          >
            Tampering Demo
          </button>
        </div>

        {activeTab === 'quadratic' && (
          <Card>
            <div className="card-header">
              <div>
                <h2 className="card-title">Quadratic Voting Explorer</h2>
                <p className="card-subtitle">Demonstration data — powered by src/algorithms/quadraticVoting.js (Cost = Votes²)</p>
              </div>
              <Badge variant="purple">Time: O(n) for n options</Badge>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {Object.entries(qvAlloc).map(([key, votes]) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3)', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-control)', border: '1px solid var(--border-color)' }}>
                  <span className="mono">{key}: {votes}² = {calculateVoteCost(votes)} credits</span>
                  <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                    <Button size="sm" variant="secondary" disabled={votes <= 0} onClick={() => setQvAlloc((p) => ({ ...p, [key]: p[key] - 1 }))}>−</Button>
                    <Button size="sm" variant="secondary" disabled={votes >= 10} onClick={() => setQvAlloc((p) => ({ ...p, [key]: p[key] + 1 }))}>+</Button>
                  </div>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-2)' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                  Total Votes: <strong>{qvSummary.totalVotes}</strong>
                </span>
                <Badge variant="active">Total Cost = {qvSummary.totalCost} credits</Badge>
              </div>
            </div>
          </Card>
        )}

        {activeTab === 'fenwick' && (
          <Card>
            <div className="card-header">
              <div>
                <h2 className="card-title">Fenwick Tree (Binary Indexed Tree)</h2>
                <p className="card-subtitle">Demonstration data — powered by src/algorithms/fenwickTree.js</p>
              </div>
              <Badge variant="purple">Update &amp; Query: O(log n)</Badge>
            </div>

            <div style={{ overflowX: 'auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '6px' }}>
                  Original Option Vote Counts (0-indexed)
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  {bitValues.map((val, idx) => (
                    <div
                      key={idx}
                      style={{
                        minWidth: '64px',
                        padding: '8px',
                        textAlign: 'center',
                        backgroundColor: idx <= queryIdx ? 'var(--accent-blue-subtle)' : 'var(--bg-app)',
                        border: `1px solid ${idx <= queryIdx ? 'var(--accent-blue)' : 'var(--border-color)'}`,
                        borderRadius: 'var(--radius-control)',
                      }}
                    >
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>[{idx}]</div>
                      <div className="mono tabular" style={{ fontWeight: 600 }}>{val}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '6px' }}>
                  Internal BIT Array (1-indexed)
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  {bitTreeArray.map((val, idx) => (
                    <div
                      key={idx}
                      style={{
                        minWidth: '64px',
                        padding: '8px',
                        textAlign: 'center',
                        backgroundColor: 'var(--bg-app)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-control)',
                      }}
                    >
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>BIT[{idx + 1}]</div>
                      <div className="mono tabular" style={{ fontWeight: 600, color: 'var(--accent-purple)' }}>{val}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center' }}>
                <Button
                  size="sm"
                  onClick={() =>
                    setBitValues((prev) => prev.map((v, i) => (i === 2 ? v + 2 : v)))
                  }
                >
                  +2 Votes at Index 2
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setBitValues([2, 3, 5, 4, 1])}
                >
                  Reset Array
                </Button>
                <select
                  className="form-select"
                  style={{ maxWidth: '180px' }}
                  value={queryIdx}
                  onChange={(e) => setQueryIdx(Number(e.target.value))}
                  aria-label="Select prefix query index"
                >
                  {bitValues.map((_, i) => (
                    <option key={i} value={i}>
                      Prefix Sum [0..{i}]
                    </option>
                  ))}
                </select>
                <Badge variant="active">
                  Prefix Sum = {prefixResult}
                </Badge>
              </div>
            </div>
          </Card>
        )}

        {activeTab === 'merkle' && (
          <Card>
            <div className="card-header">
              <div>
                <h2 className="card-title">Merkle Tree &amp; Inclusion Proof</h2>
                <p className="card-subtitle">Demonstration data (3 records, odd-node duplication)</p>
              </div>
              <Badge variant="purple">Proof Size: O(log n)</Badge>
            </div>

            {computing ? (
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                Computing SHA-256 Merkle Tree...
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '6px' }}>
                    Computed Merkle Root
                  </div>
                  <HashDisplay hash={merkleRoot} start={16} end={12} />
                </div>

                <div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '6px' }}>
                    Inclusion Proof for Leaf #1 (v2)
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                    {proofSteps.map((step, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                        <Badge variant="neutral">Sibling ({step.position})</Badge>
                        <HashDisplay hash={step.hash} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </Card>
        )}

        {activeTab === 'tamper' && (
          <div className="grid-2">
            <Card>
              <div className="card-header">
                <h2 className="card-title">Original Record</h2>
                <Badge variant={validResult ? 'active' : 'neutral'}>
                  {validResult ? 'Match (Verified)' : 'Pending'}
                </Badge>
              </div>
              <pre className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', overflowX: 'auto' }}>
                {JSON.stringify(DEMO_RECORDS[1], null, 2)}
              </pre>
            </Card>

            <Card>
              <div className="card-header">
                <h2 className="card-title">Tampered Record</h2>
                <Badge variant={tamperedResult === false ? 'warning' : 'neutral'}>
                  {tamperedResult === false ? 'Mismatch (Rejected)' : 'Pending'}
                </Badge>
              </div>
              <pre className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-danger)', overflowX: 'auto' }}>
                {JSON.stringify({ ...DEMO_RECORDS[1], vote_count: 5, credit_cost: 25 }, null, 2)}
              </pre>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
