/**
 * Fenwick Tree (Binary Indexed Tree) — Manual Implementation.
 *
 * Public API uses 0-based indexing [0 .. size - 1].
 * Internally uses 1-based indexing [1 .. size] for LSB bit manipulation: idx & -idx.
 *
 * Time Complexity:
 * - build(values): O(n)
 * - update(index, delta): O(log n)
 * - query(index): O(log n)
 * - rangeQuery(left, right): O(log n)
 * - getTotal(): O(1) (maintained incrementally)
 *
 * Space Complexity: O(n)
 */

export class FenwickTree {
  constructor(size = 0) {
    if (!Number.isInteger(size) || size < 0) {
      throw new RangeError('FenwickTree size must be a non-negative integer.');
    }
    this.size = size;
    this.tree = new Array(size + 1).fill(0);
    this.values = new Array(size).fill(0);
    this.total = 0;
  }

  /**
   * Build the Fenwick Tree from an initial array in O(n) time.
   */
  build(values) {
    if (!Array.isArray(values)) {
      throw new TypeError('build() expects an array of numbers.');
    }
    this.size = values.length;
    this.tree = new Array(this.size + 1).fill(0);
    this.values = new Array(this.size).fill(0);
    this.total = 0;

    for (let i = 0; i < this.size; i += 1) {
      const val = values[i];
      if (typeof val !== 'number' || !Number.isFinite(val)) {
        throw new RangeError(`Invalid value at index ${i}.`);
      }
      this.values[i] = val;
      this.total += val;
      this.tree[i + 1] += val;
      const parent = i + 1 + ((i + 1) & -(i + 1));
      if (parent <= this.size) {
        this.tree[parent] += this.tree[i + 1];
      }
    }
  }

  /**
   * Add `delta` to element at 0-based `index` in O(log n) time.
   */
  update(index, delta) {
    if (!Number.isInteger(index) || index < 0 || index >= this.size) {
      throw new RangeError(`Index ${index} is out of bounds [0, ${this.size - 1}].`);
    }
    if (typeof delta !== 'number' || !Number.isFinite(delta)) {
      throw new RangeError('delta must be a finite number.');
    }

    this.values[index] += delta;
    this.total += delta;

    let idx = index + 1;
    while (idx <= this.size) {
      this.tree[idx] += delta;
      idx += idx & -idx;
    }
  }

  /**
   * Prefix sum from index 0 to `index` (inclusive) in O(log n) time.
   */
  query(index) {
    if (this.size === 0) return 0;
    if (!Number.isInteger(index) || index < 0 || index >= this.size) {
      throw new RangeError(`Index ${index} is out of bounds [0, ${this.size - 1}].`);
    }

    let sum = 0;
    let idx = index + 1;
    while (idx > 0) {
      sum += this.tree[idx];
      idx -= idx & -idx;
    }
    return sum;
  }

  /**
   * Range sum from `left` to `right` (inclusive) in O(log n) time.
   */
  rangeQuery(left, right) {
    if (!Number.isInteger(left) || !Number.isInteger(right) || left < 0 || right >= this.size || left > right) {
      throw new RangeError(`Invalid range [${left}, ${right}] for size ${this.size}.`);
    }
    if (left === 0) return this.query(right);
    return this.query(right) - this.query(left - 1);
  }

  getTotal() {
    return this.total;
  }

  reset() {
    this.tree.fill(0);
    this.values.fill(0);
    this.total = 0;
  }
}

/**
 * Adapter connecting proposal voting options to a FenwickTree for aggregate vote counts.
 */
export class ProposalTallyAdapter {
  constructor(options = []) {
    this.optionIndexMap = new Map();
    const initialCounts = options.map((opt, idx) => {
      this.optionIndexMap.set(opt.id, idx);
      return Number(opt.votes || 0);
    });
    this.bit = new FenwickTree(initialCounts.length);
    this.bit.build(initialCounts);
  }

  addVotes(optionId, deltaVotes) {
    const idx = this.optionIndexMap.get(optionId);
    if (idx === undefined) {
      throw new Error(`Unknown optionId: ${optionId}`);
    }
    this.bit.update(idx, deltaVotes);
  }

  getPrefixVotes(optionIndex) {
    return this.bit.query(optionIndex);
  }

  getRangeVotes(leftIndex, rightIndex) {
    return this.bit.rangeQuery(leftIndex, rightIndex);
  }

  getTotalVotes() {
    return this.bit.getTotal();
  }
}
