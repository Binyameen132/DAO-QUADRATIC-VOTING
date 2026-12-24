# DAO VOTE — Quadratic Voting with Merkle Proofs

A university Data Structures and Algorithms (DSA) semester project implementing a transparent DAO governance voting prototype.

## Technology Stack

- **Frontend:** React.js (JavaScript ES6+), Vite, React Router, Plain CSS (CSS Variables)
- **Backend & Database (Prepared):** Supabase Auth, PostgreSQL, Edge Functions
- **Core DSA (Manual JS Implementations in Prompt 3):**
  - Quadratic Voting Algorithm (`Cost = Votes²`)
  - Fenwick Tree (Binary Indexed Tree)
  - Merkle Tree & Proof Generation/Verification
  - SHA-256 Hashing via Web Crypto API

## Current Status

**Prompt 1 Complete:** Project initialization, design system, reusable UI components, routing, all frontend pages with sample data, and Supabase client preparation.

## Installation & Running Locally

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and add your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` when connecting Supabase in Prompt 2.
