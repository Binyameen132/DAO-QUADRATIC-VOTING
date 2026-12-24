import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { Badge, Card } from '../components/common/UI';

const DSA_TOPICS = [
  {
    id: 'quadratic',
    title: 'Quadratic Voting Algorithm',
    time: 'O(1) per allocation',
    space: 'O(k) for k options',
    what: 'Computes the credit cost of casting v votes on an option as Cost = v².',
    why: 'Prevents wealthy or high-credit participants from dominating a single proposal by making marginal votes increasingly expensive.',
    realWorld: 'Used in DAO governance, public goods funding (e.g., Gitcoin), and civic budgeting.',
    visual: 'quadratic',
  },
  {
    id: 'fenwick',
    title: 'Fenwick Tree (Binary Indexed Tree)',
    time: 'O(log n) update & prefix query',
    space: 'O(n) array',
    what: 'A tree-like array structure that stores partial sums using least-significant-bit (LSB) indexing.',
    why: 'Enables fast incremental vote-total updates and prefix-sum queries across proposal options without recomputing from scratch.',
    realWorld: 'Used in real-time leaderboards, frequency tables, and range-sum analytics.',
    visual: 'fenwick',
  },
  {
    id: 'merkle-tree',
    title: 'Merkle Tree',
    time: 'O(n) build, O(log n) height',
    space: 'O(n) nodes',
    what: 'A binary hash tree where leaves are hashes of vote records and each parent is H(left || right).',
    why: 'Produces a single compact Merkle Root that commits to all accepted votes in an epoch.',
    realWorld: 'Used in Git, Certificate Transparency logs, and distributed ledgers.',
    visual: 'merkle',
  },
  {
    id: 'sha256',
    title: 'SHA-256 Hashing (Web Crypto API)',
    time: 'O(m) for message length m',
    space: 'O(1) fixed 256-bit digest',
    what: 'A cryptographic hash function producing a deterministic 64-character hex digest.',
    why: 'Ensures any tampering with a vote record changes its hash and invalidates the Merkle Root.',
    realWorld: 'Standard cryptographic primitive for data integrity and digital signatures.',
    visual: null,
  },
  {
    id: 'merkle-gen',
    title: 'Merkle Proof Generation',
    time: 'O(log n) siblings collected',
    space: 'O(log n) proof size',
    what: 'Collects the sibling hashes along the path from a target leaf up to the Merkle Root.',
    why: 'Allows a voter to prove their ballot was included without downloading the entire vote dataset.',
    realWorld: 'Light-client verification in decentralized storage and audit logs.',
    visual: null,
  },
  {
    id: 'merkle-verify',
    title: 'Merkle Proof Verification',
    time: 'O(log n) hash operations',
    space: 'O(1) auxiliary space',
    what: 'Recomputes hashes from the leaf using the proof siblings and checks if the result equals the Merkle Root.',
    why: 'Provides independent, mathematical certainty that a vote record belongs to the published root.',
    realWorld: 'Public auditability in verifiable voting and transparency logs.',
    visual: null,
  },
  {
    id: 'arrays-maps',
    title: 'Arrays & Hash Maps',
    time: 'O(1) average Hash Map lookup',
    space: 'O(n) entries',
    what: 'Contiguous indexed lists (Arrays) and key-value tables (Hash Maps / JS Objects & Maps).',
    why: 'Stores voter eligibility, prevents duplicate votes per proposal, and indexes option totals.',
    realWorld: 'Foundational data structures in every web backend and database engine.',
    visual: null,
  },
];

export default function DSAExplorer() {
  const [activeId, setActiveId] = useState(DSA_TOPICS[0].id);
  const topic = DSA_TOPICS.find((t) => t.id === activeId) || DSA_TOPICS[0];

  return (
    <DashboardLayout
      title="DSA Explorer"
      breadcrumbs={[{ label: 'DAO VOTE', to: '/dashboard' }, { label: 'DSA Explorer' }]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div className="tabs" role="tablist" aria-label="DSA Topics">
          {DSA_TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === activeId}
              className={`tab-btn ${t.id === activeId ? 'active' : ''}`}
              onClick={() => setActiveId(t.id)}
            >
              {t.title}
            </button>
          ))}
        </div>

        <Card>
          <div className="card-header">
            <div>
              <h2 className="card-title">{topic.title}</h2>
              <p className="card-subtitle">Educational overview — interactive execution in Prompt 3</p>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
              <Badge variant="purple">Time: {topic.time}</Badge>
              <Badge variant="upcoming">Space: {topic.space}</Badge>
            </div>
          </div>

          <div className="grid-3" style={{ marginTop: 'var(--space-4)' }}>
            <div style={{ padding: 'var(--space-4)', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-control)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>What it does</div>
              <p style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)' }}>{topic.what}</p>
            </div>
            <div style={{ padding: 'var(--space-4)', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-control)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Why used in DAO VOTE</div>
              <p style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)' }}>{topic.why}</p>
            </div>
            <div style={{ padding: 'var(--space-4)', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-control)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Real-world purpose</div>
              <p style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)' }}>{topic.realWorld}</p>
            </div>
          </div>

          {topic.visual === 'fenwick' && (
            <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-control)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-3)' }}>
                Fenwick Tree (1-indexed responsibility ranges)
              </div>
              <svg viewBox="0 0 520 150" width="100%" height="auto" role="img" aria-label="Fenwick Tree diagram">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => {
                  const x = 35 + (idx - 1) * 60;
                  return (
                    <g key={idx}>
                      <rect x={x - 20} y="95" width="40" height="32" rx="6" fill="#111A2E" stroke="#3B82F6" strokeWidth="1.5" />
                      <text x={x} y="115" textAnchor="middle" fill="#F1F5F9" fontSize="12" fontFamily="JetBrains Mono, monospace">
                        [{idx}]
                      </text>
                    </g>
                  );
                })}
                <path d="M 95 95 C 95 60, 35 60, 35 95" fill="none" stroke="#8B5CF6" strokeWidth="1.5" />
                <path d="M 215 95 C 215 35, 95 35, 95 95" fill="none" stroke="#8B5CF6" strokeWidth="1.5" />
                <path d="M 455 95 C 455 15, 215 15, 215 95" fill="none" stroke="#22C55E" strokeWidth="1.5" />
              </svg>
            </div>
          )}

          {topic.visual === 'merkle' && (
            <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-control)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-3)' }}>
                Merkle Tree Structure (Leaves → Intermediate Hashes → Root)
              </div>
              <svg viewBox="0 0 520 190" width="100%" height="auto" role="img" aria-label="Merkle Tree diagram">
                <line x1="260" y1="36" x2="150" y2="86" stroke="#3B82F6" strokeWidth="1.5" />
                <line x1="260" y1="36" x2="370" y2="86" stroke="#3B82F6" strokeWidth="1.5" />
                <line x1="150" y1="106" x2="90" y2="150" stroke="#3B82F6" strokeWidth="1.5" />
                <line x1="150" y1="106" x2="210" y2="150" stroke="#3B82F6" strokeWidth="1.5" />
                <line x1="370" y1="106" x2="310" y2="150" stroke="#3B82F6" strokeWidth="1.5" />
                <line x1="370" y1="106" x2="430" y2="150" stroke="#3B82F6" strokeWidth="1.5" />

                <rect x="200" y="14" width="120" height="28" rx="6" fill="#17223B" stroke="#8B5CF6" strokeWidth="1.8" />
                <text x="260" y="32" textAnchor="middle" fill="#F1F5F9" fontSize="11" fontFamily="JetBrains Mono, monospace">Merkle Root</text>

                <rect x="100" y="82" width="100" height="26" rx="6" fill="#111A2E" stroke="#3B82F6" strokeWidth="1.5" />
                <text x="150" y="99" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono, monospace">H(1,2)</text>

                <rect x="320" y="82" width="100" height="26" rx="6" fill="#111A2E" stroke="#3B82F6" strokeWidth="1.5" />
                <text x="370" y="99" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono, monospace">H(3,4)</text>

                {[
                  { x: 90, label: 'Vote 1' },
                  { x: 210, label: 'Vote 2' },
                  { x: 310, label: 'Vote 3' },
                  { x: 430, label: 'Vote 4' },
                ].map((leaf) => (
                  <g key={leaf.label}>
                    <rect x={leaf.x - 40} y="148" width="80" height="26" rx="6" fill="#111A2E" stroke="#22C55E" strokeWidth="1.5" />
                    <text x={leaf.x} y="165" textAnchor="middle" fill="#F1F5F9" fontSize="11" fontFamily="JetBrains Mono, monospace">
                      {leaf.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
