# Instructor Demonstration & Viva Guide

1. **Authentication & Protected Routes**: Open `/login`, sign in with a registered voter account, and show session persistence across page refresh.
2. **Quadratic Voting**: Open `/voting` or `/dsa-explorer` → **Quadratic Voting (Live)** tab. Show `3² + 2² + 1² = 14 credits` and explain why marginal votes cost quadratically more.
3. **Fenwick Tree**: Open `/dsa-explorer` → **Fenwick Tree (Live)** tab. Click **+2 Votes at Index 2** and show the internal 1-indexed BIT array updating in $O(\log n)$ time.
4. **Merkle Tree & Proof**: Open `/dsa-explorer` → **Merkle Tree & Proof (Live)** tab to inspect the computed SHA-256 Merkle Root and $O(\log n)$ sibling hashes.
5. **Tampering Detection**: Open **Tampering Demo** tab to show that modifying `vote_count` from `3` to `5` causes `verifyMerkleProof` to return **Mismatch (Rejected)**.
6. **Security**: Explain that `submit-vote` verifies the JWT server-side and calls `submit_quadratic_vote` (`FOR UPDATE` row lock), so users cannot forge credits or bypass eligibility.
