import { hashInternalNode, hashLeaf } from './hashing.js';
import { serializeVotingRecord } from '../utils/canonicalSerialization.js';

/**
 * Merkle Tree — Manual Implementation.
 *
 * Hashing & Odd-Node Strategy:
 * - Leaf hash:     SHA256(0x00 || canonicalSerializedRecord)
 * - Internal hash: SHA256(0x01 || leftHashBytes || rightHashBytes)
 * - Odd number of nodes at any level: duplicate the last node at that level.
 * - Empty input: root is `null`, levels is `[]`.
 *
 * Time Complexity: O(n) hash operations for n records.
 * Space Complexity: O(n) nodes stored across levels.
 */
export class MerkleTree {
  constructor() {
    this.leaves = [];
    this.levels = [];
    this.root = null;
  }

  static async fromRecords(records) {
    const tree = new MerkleTree();
    await tree.build(records);
    return tree;
  }

  async build(records) {
    if (!Array.isArray(records)) {
      throw new TypeError('MerkleTree.build expects an array of records.');
    }

    if (records.length === 0) {
      this.leaves = [];
      this.levels = [];
      this.root = null;
      return this;
    }

    const leafHashes = await Promise.all(
      records.map(async (record) => {
        const serialized = typeof record === 'string' ? record : serializeVotingRecord(record);
        return hashLeaf(serialized);
      })
    );

    this.leaves = leafHashes;
    this.levels = [leafHashes];

    let currentLevel = leafHashes;
    while (currentLevel.length > 1) {
      const nextLevel = [];
      for (let i = 0; i < currentLevel.length; i += 2) {
        if (i + 1 < currentLevel.length) {
          const parent = await hashInternalNode(currentLevel[i], currentLevel[i + 1]);
          nextLevel.push(parent);
        } else {
          // sha256-merkle-v2: promote unpaired node unchanged (prevents [A,B,C] == [A,B,C,C] collision)
          nextLevel.push(currentLevel[i]);
        }
      }
      this.levels.push(nextLevel);
      currentLevel = nextLevel;
    }

    this.root = currentLevel[0];
    return this;
  }

  getRoot() {
    return this.root;
  }

  getLevels() {
    return this.levels;
  }

  getLeafCount() {
    return this.leaves.length;
  }
}
