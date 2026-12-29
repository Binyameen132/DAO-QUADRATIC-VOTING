import test from 'node:test';
import assert from 'node:assert/strict';
import { MerkleTree } from '../../src/algorithms/merkleTree.js';

const makeRecord = (i) => ({
  id: `vote-${i}`,
  proposal_id: 'prop-1',
  voter_id: `voter-${i}`,
  option_id: 'opt-1',
  vote_count: 2,
  credit_cost: 4,
});

test('MerkleTree handles empty input safely', async () => {
  const tree = await MerkleTree.fromRecords([]);
  assert.equal(tree.getRoot(), null);
  assert.deepEqual(tree.getLevels(), []);
});

test('MerkleTree builds consistent roots for 1..5 leaves', async () => {
  for (const count of [1, 2, 3, 4, 5]) {
    const records = Array.from({ length: count }, (_, i) => makeRecord(i));
    const t1 = await MerkleTree.fromRecords(records);
    const t2 = await MerkleTree.fromRecords(records);
    assert.ok(t1.getRoot());
    assert.equal(t1.getRoot(), t2.getRoot());
    assert.equal(t1.getLeafCount(), count);
  }
});

test('MerkleTree root changes when a record is modified', async () => {
  const r1 = [makeRecord(1), makeRecord(2), makeRecord(3)];
  const r2 = [makeRecord(1), { ...makeRecord(2), vote_count: 3, credit_cost: 9 }, makeRecord(3)];
  const t1 = await MerkleTree.fromRecords(r1);
  const t2 = await MerkleTree.fromRecords(r2);
  assert.notEqual(t1.getRoot(), t2.getRoot());
});

test('MerkleTree [A,B,C] and [A,B,C,C] produce different roots (no duplicate-leaf collision)', async () => {
  const a = makeRecord(1);
  const b = makeRecord(2);
  const c = makeRecord(3);
  const t3 = await MerkleTree.fromRecords([a, b, c]);
  const t4 = await MerkleTree.fromRecords([a, b, c, c]);
  assert.notEqual(t3.getRoot(), t4.getRoot());
});
