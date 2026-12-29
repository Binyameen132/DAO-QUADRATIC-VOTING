import React from 'react';
import { Link } from 'react-router-dom';
import { DaoVoteLogo, Icons } from '../components/common/Icons';
import { Badge, Card } from '../components/common/UI';

export default function Landing() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-app)' }}>
      <header className="auth-header">
        <DaoVoteLogo />
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <Link to="/login" className="btn btn-ghost btn-sm">
            Sign In
          </Link>
          <Link to="/register" className="btn btn-primary btn-sm">
            Register
          </Link>
        </div>
      </header>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: 'var(--space-12) var(--space-6)' }}>
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 'var(--space-8)',
            alignItems: 'center',
            marginBottom: 'var(--space-12)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <Badge variant="purple">DSA Governance Prototype</Badge>
            </div>
            <h1
              style={{
                fontSize: 'clamp(32px, 5vw, 48px)',
                fontWeight: 700,
                lineHeight: 1.12,
                letterSpacing: '-0.02em',
              }}
            >
              Governance you can inspect, verify, and audit.
            </h1>
            <p style={{ fontSize: 'var(--text-base)', color: 'var(--text-secondary)', maxWidth: '520px' }}>
              DAO VOTE combines Quadratic Voting (<span className="mono">Cost = Votes²</span>) with
              Fenwick Trees and SHA-256 Merkle Proofs so every voter can express preference strength
              while every accepted ballot remains cryptographically verifiable.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
              <Link to="/dashboard" className="btn btn-primary">
                Open Governance Dashboard
                <Icons.ArrowRight />
              </Link>
              <Link to="/dsa-explorer" className="btn btn-secondary">
                Explore DSA Architecture
              </Link>
            </div>
          </div>

          <Card>
            <div className="card-header">
              <div>
                <h2 className="card-title" style={{ fontSize: 'var(--text-base)' }}>
                  Quadratic Cost Curve
                </h2>
                <p className="card-subtitle">Marginal cost grows quadratically: C(v) = v²</p>
              </div>
              <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-purple)' }}>
                O(1) cost calc
              </span>
            </div>
            <svg viewBox="0 0 360 200" style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Quadratic cost curve chart">
              <line x1="40" y1="170" x2="340" y2="170" stroke="#233050" strokeWidth="1.5" />
              <line x1="40" y1="20" x2="40" y2="170" stroke="#233050" strokeWidth="1.5" />
              <path
                d="M 40 170 Q 190 162 320 30"
                fill="none"
                stroke="#3B82F6"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {[
                { x: 96, y: 164, label: '1→1' },
                { x: 152, y: 146, label: '2→4' },
                { x: 208, y: 116, label: '3→9' },
                { x: 264, y: 74, label: '4→16' },
                { x: 320, y: 30, label: '5→25' },
              ].map((pt) => (
                <g key={pt.label}>
                  <circle cx={pt.x} cy={pt.y} r="4.5" fill="#8B5CF6" stroke="#0A0F1E" strokeWidth="1.5" />
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </Card>
        </section>

        <section>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
            Vote, Record, Verify
          </h2>
          <div className="grid-3">
            <Card interactive>
              <Badge variant="active">1. Vote</Badge>
              <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginTop: 'var(--space-3)' }}>
                Quadratic Allocation
              </h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
                Allocate credits across proposal options. Expressing stronger conviction costs
                quadratically more credits, preventing single-voter dominance.
              </p>
            </Card>
            <Card interactive>
              <Badge variant="upcoming">2. Record</Badge>
              <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginTop: 'var(--space-3)' }}>
                Fenwick Tree Tallies
              </h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
                Accepted votes update option totals in logarithmic time using a Binary Indexed Tree
                backed by persistent PostgreSQL storage.
              </p>
            </Card>
            <Card interactive>
              <Badge variant="purple">3. Verify</Badge>
              <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginTop: 'var(--space-3)' }}>
                SHA-256 Merkle Proofs
              </h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
                Every accepted vote record is hashed with Web Crypto SHA-256 and anchored to a
                Merkle Root for independent inclusion verification.
              </p>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
