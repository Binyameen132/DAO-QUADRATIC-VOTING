# Project Architecture — DAO Quadratic Voting with Merkle Proofs

## 1. Frontend (`src/`)
- **React 19 + Vite + React Router**: Single-page application with `AuthLayout` (public/auth) and `DashboardLayout` (protected).
- **Design System (`src/styles/`)**: `variables.css` tokens, `global.css`, `layout.css`, `components.css` (plain CSS, no Tailwind/Bootstrap).
- **Services (`src/services/`)**: `authService.js`, `proposalService.js`, `votingService.js`, `verificationService.js`.

## 2. DSA Modules (`src/algorithms/` & `src/utils/`)
- `quadraticVoting.js`: $C(v) = v^2$ cost calculation, multi-option summation, and credit budget validation.
- `fenwickTree.js`: 0-based `FenwickTree` + `ProposalTallyAdapter` for $O(\log n)$ cumulative vote tallies.
- `hashing.js`: Web Crypto API `SHA-256` with `0x00` leaf and `0x01` internal node domain separation.
- `merkleTree.js` & `merkleProof.js`: Binary Merkle Tree construction, $O(\log n)$ proof generation, and verification.
- `canonicalSerialization.js`: Deterministic JSON serialization for `voting_records`.

## 3. Backend (`supabase/`)
- **PostgreSQL + RLS (`supabase/migrations/`)**: `profiles`, `proposals`, `proposal_options`, `voter_eligibility`, `voter_credits`, `voting_records`, `audit_logs`, `merkle_batches`, `merkle_leaves`, `vote_idempotency`.
- **Edge Functions (`supabase/functions/`)**: `submit-vote`, `get-voting-results`, `generate-merkle-proof`, `verify-merkle-proof`.
