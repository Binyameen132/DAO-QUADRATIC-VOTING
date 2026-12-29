# Secure Voting Architecture — DAO Quadratic Voting with Merkle Proofs

## 1. End-to-End Flow
`React Voting UI` → `Supabase Auth (JWT)` → `submit-vote Edge Function` → `submit_quadratic_vote PostgreSQL RPC` → `voting_records + voter_credits + audit_logs` → `Merkle Snapshot & Proof Verification`.

## 2. Server-Side Validation & Concurrency
- **Authentication:** Every Edge Function extracts the `Authorization: Bearer <token>` header and verifies it via `userClient.auth.getUser()`. Voter ID is derived from `user.id`, never from the request body.
- **Row-Level Locking:** `submit_quadratic_vote` locks the voter's `voter_credits` row with `FOR UPDATE` inside a single PostgreSQL transaction.
- **Idempotency:** `vote_idempotency(request_id, voter_id)` prevents duplicate deductions on network retries.
- **Quadratic Cost Enforcement:** `credit_cost = vote_count * vote_count` is computed in PostgreSQL and enforced by `CHECK (credit_cost = vote_count * vote_count)`.

## 3. Merkle Root Lifecycle & Verification
- `merkle_batches` stores `Pending`, `Finalized`, or `Invalidated` snapshots for closed proposals.
- `generate-merkle-proof` reconstructs the `MerkleTree` from canonicalized `voting_records` and returns the $O(\log n)$ sibling proof.
- `verify-merkle-proof` independently recomputes the root using `verifyMerkleProof` and compares it against the finalized `merkle_root`.

## 4. Security Limitations
- Merkle proofs guarantee **data inclusion and integrity**, not voter anonymity or zero-knowledge privacy.
- Account-based eligibility reduces abuse but does not independently eliminate Sybil attacks.
