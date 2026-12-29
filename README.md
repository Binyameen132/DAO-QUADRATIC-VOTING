# DAO VOTE — Quadratic Voting with Merkle Proofs

A university Data Structures and Algorithms (DSA) semester project implementing a transparent DAO governance voting prototype with **Quadratic Voting**, **Fenwick Trees**, **SHA-256 Merkle Trees**, and **Supabase**.

## Key Features
- **Quadratic Voting (`Cost = Votes²`):** Express preference strength while preventing single-voter dominance.
- **Fenwick Tree (Binary Indexed Tree):** $O(\log n)$ cumulative vote-total updates and prefix/range queries.
- **SHA-256 Merkle Trees & Proofs:** Domain-separated (`0x00` leaf, `0x01` internal) cryptographic inclusion proofs using the native Web Crypto API.
- **Supabase Backend:** Authentication, PostgreSQL with Row Level Security (RLS), atomic `submit_quadratic_vote` RPC, and Edge Functions.

## Technology Stack
- **Frontend:** React, JavaScript (ES6+), Vite, React Router, Plain CSS
- **Backend:** Supabase Auth, PostgreSQL, Edge Functions (Deno/TypeScript)
- **DSA:** Manual JavaScript implementations in `src/algorithms/`

## Local Setup
```bash
npm install
cp .env.example .env
# Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env
npm run dev
```

## Testing & Build
```bash
node --test tests/algorithms/*.test.js
npm run build
```

## Documentation
- [DSA Implementation](docs/DSA-IMPLEMENTATION.md)
- [Secure Voting Architecture](docs/SECURE-VOTING-ARCHITECTURE.md)
- [Project Architecture](docs/PROJECT-ARCHITECTURE.md)
- [Instructor Demo Guide](docs/DEMO-GUIDE.md)
