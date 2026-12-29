import { compareHexDigests, hashInternalNode, hashLeaf } from './hashing.js';
import { serializeVotingRecord } from '../utils/canonicalSerialization.js';

/**
 * Generate a Merkle inclusion proof for `leafIndex` in `tree`.
 * Time Complexity: O(log n)
 * Space Complexity: O(log n)
 */
export function generateMerkleProof(tree, leafIndex) {
  if (!tree || !Array.isArray(tree.levels) || tree.levels.length === 0) {
    throw new Error('Cannot generate proof from an empty Merkle Tree.');
  }
  const leafCount = tree.leaves.length;
  if (!Number.isInteger(leafIndex) || leafIndex < 0 || leafIndex >= leafCount) {
    throw new RangeError(`leafIndex ${leafIndex} is out of bounds [0, ${leafCount - 1}].`);
  }

  const proof = [];
  let idx = leafIndex;

  for (let levelIdx = 0; levelIdx < tree.levels.length - 1; levelIdx += 1) {
    const level = tree.levels[levelIdx];
    const isRightNode = idx % 2 === 1;
    const siblingIdx = isRightNode ? idx - 1 : idx + 1;
    const siblingHash = siblingIdx < level.length ? level[siblingIdx] : level[idx];

    proof.push({
      hash: siblingHash,
      position: isRightNode ? 'left' : 'right',
    });

    idx = Math.floor(idx / 2);
  }

  return proof;
}

/**
 * Verify a Merkle inclusion proof against an expected Merkle Root.
 * Time Complexity: O(log n)
 */
export async function verifyMerkleProof(record, proof, expectedRoot) {
  try {
    if (!record || !Array.isArray(proof) || typeof expectedRoot !== 'string' || !expectedRoot) {
      return false;
    }

    const serialized = typeof record === 'string' ? record : serializeVotingRecord(record);
    let computedHash = await hashLeaf(serialized);

    for (let i = 0; i < proof.length; i += 1) {
      const step = proof[i];
      if (!step || typeof step.hash !== 'string' || (step.position !== 'left' && step.position !== 'right')) {
        return false;
      }
      computedHash =
        step.position === 'left'
          ? await hashInternalNode(step.hash, computedHash)
          : await hashInternalNode(computedHash, step.hash);
    }

    return compareHexDigests(computedHash, expectedRoot);
  } catch {
    return false;
  }
}
