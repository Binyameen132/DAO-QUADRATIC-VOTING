# DSA Implementation Guide — DAO Quadratic Voting with Merkle Proofs

## 1. Quadratic Voting (`src/algorithms/quadraticVoting.js`)
- **What it is:** A voting mechanism where the credit cost of casting $v$ votes on an option is $C(v) = v^2$.
- **Why it is used:** Prevents a single participant from dominating a proposal by making marginal votes quadratically more expensive.
- **Multi-option rule:** Total cost is $\sum v_i^2$ across all options $i$, not $(\sum v_i)^2$.
- **Time Complexity:** $O(1)$ per option, $O(n)$ for $n$ options.

## 2. Fenwick Tree / Binary Indexed Tree (`src/algorithms/fenwickTree.js`)
- **What it is:** A 1-indexed internal array (`tree[1..n]`) that stores partial sums using least-significant-bit (`idx & -idx`) jumps, exposed via a 0-based public API.
- **Why it is used:** Maintains cumulative vote tallies across proposal options (`ProposalTallyAdapter`) so point updates and range/prefix queries run in $O(\log n)$ time.
- **Operations & Complexity:**
  - `build(values)`: $O(n)$
  - `update(index, delta)`: $O(\log n)$
  - `query(index)` (prefix sum): $O(\log n)$
  - `rangeQuery(left, right)`: $O(\log n)$
  - `getTotal()`: $O(1)$
- **Space Complexity:** $O(n)$.

## 3. SHA-256 Hashing (`src/algorithms/hashing.js`)
- **What it is:** Cryptographic hashing via the native Web Crypto API (`crypto.subtle.digest("SHA-256", ...)`).
- **Hashing vs. Encryption:** Hashing is one-way and deterministic; encryption is reversible with a key.
- **Canonical Serialization (`src/utils/canonicalSerialization.js`):** Ensures identical logical voting records always produce the exact same UTF-8 JSON string before hashing.

## 4. Merkle Tree (`src/algorithms/merkleTree.js`)
- **What it is:** A binary hash tree committing to a set of accepted voting records via a single 64-character Merkle Root.
- **Domain Separation:**
  - Leaf: `SHA256(0x00 || canonicalSerializedRecord)`
  - Internal Node: `SHA256(0x01 || leftBytes || rightBytes)`
- **Odd-Node Strategy:** If a level has an odd number of nodes, the last node is duplicated.
- **Empty Tree:** Returns `root = null` and `levels = []`.
- **Complexity:** $O(n)$ hash operations to build, $O(n)$ space.

## 5. Merkle Proof Generation & Verification (`src/algorithms/merkleProof.js`)
- **Inclusion Proof:** Collects the $O(\log n)$ sibling hashes and their `left`/`right` positions along the path from a leaf to the root.
- **Verification:** Recomputes the leaf hash from the record, folds each sibling in order, and compares the resulting root with the expected Merkle Root using byte-level comparison (`compareHexDigests`).
- **Tampering:** Modifying any field in the voting record changes its leaf hash, which changes every ancestor hash and causes verification to return `false`.
- **Complexity:** $O(\log n)$ time and space.
