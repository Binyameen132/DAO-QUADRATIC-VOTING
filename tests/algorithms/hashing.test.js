import test from 'node:test';
import assert from 'node:assert/strict';
import { sha256, hashLeaf, hashInternalNode } from '../../src/algorithms/hashing.js';

test('sha256 matches standard NIST test vector for empty string', async () => {
  const digest = await sha256('');
  assert.equal(digest, 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
});

test('sha256 is deterministic and handles Unicode', async () => {
  const a1 = await sha256('DAO VOTE 🗳️');
  const a2 = await sha256('DAO VOTE 🗳️');
  const b = await sha256('DAO VOTE');
  assert.equal(a1, a2);
  assert.notEqual(a1, b);
  assert.equal(a1.length, 64);
});

test('hashLeaf and hashInternalNode use domain separation', async () => {
  const leaf = await hashLeaf('test');
  const plain = await sha256('test');
  assert.notEqual(leaf, plain);
  const parent = await hashInternalNode(leaf, leaf);
  assert.equal(parent.length, 64);
});
