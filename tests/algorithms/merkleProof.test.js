import test from 'node:test';
import assert from 'node:assert/strict';
import { MerkleTree } from '../../src/algorithms/merkleTree.js';
import { generateMerkleProof, verifyMerkleProof } from '../../src/algorithms/merkleProof.js';

const makeRecord = (i) => ({
  id: `vote-${i}`,
  proposal_id: 'prop-1',
  voter_id: `voter-${i}`,
  option_id: 'opt-1',
  vote_count: i + 1,
  credit_cost: (i + 1) * (i + 1),
});

test('Merkle proof succeeds for first, middle, last, and single-leaf trees', async () => {
  const single = await MerkleTree.fromRecords([makeRecord(0)]);
  const singleProof = generateMerkleProof(single, 0);
  assert.equal(await verifyMerkleProof(makeRecord(0), singleProof, single.getRoot()), true);

  const records = [0, 1, 2, 3, 4].map(makeRecord);
  const tree = await MerkleTree.fromRecords(records);
  for (const idx of [0, 2, 4]) {
    const proof = generateMerkleProof(tree, idx);
    const valid = await verifyMerkleProof(records[idx], proof, tree.getRoot());
    assert.equal(valid, true);
  }
});

test('Tampered record, altered sibling, or wrong root fails verification', async () => {
  const records = [0, 1, 2, 3].map(makeRecord);
  const tree = await MerkleTree.fromRecords(records);
  const proof = generateMerkleProof(tree, 1);
  const root = tree.getRoot();

  const tamperedRecord = { ...records[1], vote_count: 9, credit_cost: 81 };
  assert.equal(await verifyMerkleProof(tamperedRecord, proof, root), false);

  const tamperedProof = proof.map((step, i) =>
    i === 0 ? { ...step, hash: '0'.repeat(64) } : step
  );
  assert.equal(await verifyMerkleProof(records[1], tamperedProof, root), false);

  assert.equal(await verifyMerkleProof(records[1], proof, 'f'.repeat(64)), false);
  assert.throws(() => generateMerkleProof(tree, 99), RangeError);
});
