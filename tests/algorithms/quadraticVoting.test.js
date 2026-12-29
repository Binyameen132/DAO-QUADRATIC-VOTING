import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateVoteCost,
  calculateTotalCost,
  validateVoteAllocation,
  calculateRemainingCredits,
  calculateMaximumAffordableVotes,
  calculateVotingSummary,
} from '../../src/algorithms/quadraticVoting.js';

test('calculateVoteCost computes v^2 for valid non-negative integers', () => {
  assert.equal(calculateVoteCost(0), 0);
  assert.equal(calculateVoteCost(1), 1);
  assert.equal(calculateVoteCost(2), 4);
  assert.equal(calculateVoteCost(5), 25);
  assert.equal(calculateVoteCost(10), 100);
});

test('calculateVoteCost rejects negative, NaN, Infinity, and floats', () => {
  assert.throws(() => calculateVoteCost(-1), RangeError);
  assert.throws(() => calculateVoteCost(NaN), RangeError);
  assert.throws(() => calculateVoteCost(Infinity), RangeError);
  assert.throws(() => calculateVoteCost(2.5), RangeError);
});

test('calculateTotalCost sums squares across multiple options', () => {
  assert.equal(calculateTotalCost({ optA: 3, optB: 2, optC: 1 }), 14);
  assert.equal(calculateTotalCost([3, 2, 1]), 14);
});

test('validateVoteAllocation enforces credit budget', () => {
  const ok = validateVoteAllocation({ a: 3, b: 2 }, 15);
  assert.equal(ok.valid, true);
  assert.equal(ok.totalCost, 13);

  const fail = validateVoteAllocation({ a: 5, b: 1 }, 20);
  assert.equal(fail.valid, false);
  assert.match(fail.error, /26 credits/);
});

test('calculateRemainingCredits and calculateMaximumAffordableVotes', () => {
  assert.equal(calculateRemainingCredits(100, 36), 64);
  assert.equal(calculateMaximumAffordableVotes(100), 10);
  assert.equal(calculateMaximumAffordableVotes(99), 9);
  const summary = calculateVotingSummary({ a: 2, b: 3 });
  assert.equal(summary.totalVotes, 5);
  assert.equal(summary.totalCost, 13);
});
