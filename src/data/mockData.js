/**
 * Sample Data for Stage 1 Frontend Foundation.
 * Clearly separated from real Supabase PostgreSQL records (to be connected in Prompt 2).
 * None of the sample hashes or proofs represent real cryptographic verification.
 */

export const SAMPLE_PROPOSALS = [
  {
    id: 'PROP-2026-01',
    title: 'Allocate 40% of Treasury to Open-Source Security Audits',
    description:
      'Fund independent smart-system and cryptographic audits for core DAO tooling over Q1–Q2, with public reports published to the governance portal.',
    creator: '0x71C...9A24',
    createdAt: '2026-12-10',
    deadline: '2026-12-30',
    status: 'Active',
    creditBudget: 100,
    totalVoters: 142,
    eligibleVoters: 200,
    totalVotesCast: 318,
    totalCreditsSpent: 1140,
    options: [
      { id: 'opt-1a', label: 'Approve Full 40% Allocation', votes: 184, credits: 680 },
      { id: 'opt-1b', label: 'Approve 20% Phased Allocation', votes: 98, credits: 340 },
      { id: 'opt-1c', label: 'Defer to Next Quarter', votes: 36, credits: 120 },
    ],
  },
  {
    id: 'PROP-2026-02',
    title: 'Adopt Quadratic Voting Credit Cap of 100 Credits per Epoch',
    description:
      'Standardize voter credit budgets across all governance epochs to prevent whale dominance and encourage broad community participation.',
    creator: '0x38F...4E11',
    createdAt: '2026-12-14',
    deadline: '2027-01-05',
    status: 'Active',
    creditBudget: 100,
    totalVoters: 118,
    eligibleVoters: 200,
    totalVotesCast: 245,
    totalCreditsSpent: 890,
    options: [
      { id: 'opt-2a', label: 'Enforce 100-Credit Cap', votes: 152, credits: 560 },
      { id: 'opt-2b', label: 'Use 150-Credit Cap', votes: 61, credits: 220 },
      { id: 'opt-2c', label: 'Keep Variable Budgets', votes: 32, credits: 110 },
    ],
  },
  {
    id: 'PROP-2026-03',
    title: 'Launch University Research Grants for Zero-Knowledge Tooling',
    description:
      'Establish a micro-grant program supporting student-led research in Merkle proof optimization and verifiable voting systems.',
    creator: '0x94A...1B07',
    createdAt: '2026-12-20',
    deadline: '2027-01-15',
    status: 'Upcoming',
    creditBudget: 100,
    totalVoters: 0,
    eligibleVoters: 200,
    totalVotesCast: 0,
    totalCreditsSpent: 0,
    options: [
      { id: 'opt-3a', label: 'Approve Grant Program', votes: 0, credits: 0 },
      { id: 'opt-3b', label: 'Request Revised Budget', votes: 0, credits: 0 },
    ],
  },
  {
    id: 'PROP-2026-04',
    title: 'Migrate Governance Archive to Verifiable Merkle Snapshots',
    description:
      'Archive all closed epoch vote tallies with SHA-256 Merkle roots so any participant can independently audit historical outcomes.',
    creator: '0x12D...8C55',
    createdAt: '2026-11-18',
    deadline: '2026-12-05',
    status: 'Closed',
    creditBudget: 100,
    totalVoters: 176,
    eligibleVoters: 200,
    totalVotesCast: 412,
    totalCreditsSpent: 1520,
    options: [
      { id: 'opt-4a', label: 'Approve Merkle Archive', votes: 295, credits: 1110 },
      { id: 'opt-4b', label: 'Keep Raw Logs Only', votes: 117, credits: 410 },
    ],
  },
];

export const SAMPLE_VOTE_HISTORY = [
  {
    id: 'VOTE-9041',
    proposalId: 'PROP-2026-01',
    proposalTitle: 'Allocate 40% of Treasury to Open-Source Security Audits',
    option: 'Approve Full 40% Allocation',
    votes: 4,
    creditCost: 16,
    submittedAt: '2026-12-18 14:22',
    status: 'Not yet verified',
    sampleHash: 'a4f8c12e90b34d71c8e2a5f910d3b6c4e8a1f2d9b7c3e5a10f8d2c4b6e9a1f3d',
  },
  {
    id: 'VOTE-9042',
    proposalId: 'PROP-2026-02',
    proposalTitle: 'Adopt Quadratic Voting Credit Cap of 100 Credits per Epoch',
    option: 'Enforce 100-Credit Cap',
    votes: 3,
    creditCost: 9,
    submittedAt: '2026-12-19 09:45',
    status: 'Not yet verified',
    sampleHash: 'c91e3b7a52d04f88a1c6e9b3d7f204a8c5e1b9d3f7a2c6e8b0d4f1a3c5e7b9d2',
  },
  {
    id: 'VOTE-8910',
    proposalId: 'PROP-2026-04',
    proposalTitle: 'Migrate Governance Archive to Verifiable Merkle Snapshots',
    option: 'Approve Merkle Archive',
    votes: 5,
    creditCost: 25,
    submittedAt: '2026-12-01 18:10',
    status: 'Not yet verified',
    sampleHash: '7e2d4f6a8c0b1e3d5f7a9c1b3d5e7f9a0b2c4d6e8f1a3b5c7d9e0f2a4b6c8d1e',
  },
];

export const SAMPLE_ACTIVITY = [
  {
    id: 'act-1',
    title: 'New proposal queued: University Research Grants',
    time: '2 hours ago',
    type: 'Upcoming',
  },
  {
    id: 'act-2',
    title: '142 eligible voters participated in PROP-2026-01',
    time: '5 hours ago',
    type: 'Active',
  },
  {
    id: 'act-3',
    title: 'PROP-2026-04 closed with 88% turnout',
    time: '19 days ago',
    type: 'Closed',
  },
];

export const SAMPLE_MERKLE_ROOT =
  'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
