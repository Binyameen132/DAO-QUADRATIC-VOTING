import test from 'node:test';
import assert from 'node:assert/strict';
import { FenwickTree, ProposalTallyAdapter } from '../../src/algorithms/fenwickTree.js';

test('FenwickTree build, prefix sums, point update, and range query', () => {
  const bit = new FenwickTree();
  bit.build([2, 3, 5, 4, 1]);

  assert.equal(bit.query(0), 2);
  assert.equal(bit.query(1), 5);
  assert.equal(bit.query(2), 10);
  assert.equal(bit.query(3), 14);
  assert.equal(bit.query(4), 15);
  assert.equal(bit.getTotal(), 15);

  // Update index 2 from 5 to 7 (delta +2)
  bit.update(2, 2);
  assert.equal(bit.query(2), 12);
  assert.equal(bit.getTotal(), 17);
  assert.equal(bit.rangeQuery(1, 3), 3 + 7 + 4);
});

test('FenwickTree handles single-element, zeros, and out-of-bounds', () => {
  const single = new FenwickTree();
  single.build([0]);
  assert.equal(single.query(0), 0);
  single.update(0, 9);
  assert.equal(single.getTotal(), 9);
  assert.throws(() => single.query(1), RangeError);
  assert.throws(() => single.update(-1, 1), RangeError);
});

test('ProposalTallyAdapter tracks option vote counts', () => {
  const adapter = new ProposalTallyAdapter([
    { id: 'opt-1', votes: 10 },
    { id: 'opt-2', votes: 20 },
    { id: 'opt-3', votes: 5 },
  ]);
  assert.equal(adapter.getTotalVotes(), 35);
  adapter.addVotes('opt-2', 4);
  assert.equal(adapter.getRangeVotes(1, 2), 29);
  assert.equal(adapter.getTotalVotes(), 39);
});
