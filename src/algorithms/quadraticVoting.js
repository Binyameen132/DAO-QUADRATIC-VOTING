/**
 * Quadratic Voting Algorithm — Manual Implementation.
 *
 * Core formula: C(v) = v^2
 * Multi-option total: sum(v_i^2) for each option i (NOT (sum v_i)^2).
 *
 * Time Complexity:
 * - calculateVoteCost: O(1)
 * - calculateTotalCost / validateVoteAllocation / calculateVotingSummary: O(n) for n options
 */

const MAX_SAFE_VOTES = Math.floor(Math.sqrt(Number.MAX_SAFE_INTEGER));

export function calculateVoteCost(votes) {
  if (typeof votes !== 'number' || !Number.isFinite(votes) || !Number.isInteger(votes)) {
    throw new RangeError('Votes must be a finite integer.');
  }
  if (votes < 0) {
    throw new RangeError('Votes cannot be negative.');
  }
  if (votes > MAX_SAFE_VOTES) {
    throw new RangeError('Votes exceed safe integer bounds.');
  }
  return votes * votes;
}

export function calculateTotalCost(allocations) {
  const values = Array.isArray(allocations)
    ? allocations
    : allocations && typeof allocations === 'object'
      ? Object.values(allocations)
      : null;

  if (!values) {
    throw new TypeError('Allocations must be an array or an object mapping option IDs to vote counts.');
  }

  let total = 0;
  for (let i = 0; i < values.length; i += 1) {
    const cost = calculateVoteCost(values[i]);
    if (!Number.isSafeInteger(total + cost)) {
      throw new RangeError('Total credit cost exceeds safe integer bounds.');
    }
    total += cost;
  }
  return total;
}

export function calculateRemainingCredits(availableCredits, usedCredits) {
  if (
    typeof availableCredits !== 'number' ||
    !Number.isFinite(availableCredits) ||
    availableCredits < 0
  ) {
    throw new RangeError('Available credits must be a non-negative finite number.');
  }
  if (typeof usedCredits !== 'number' || !Number.isFinite(usedCredits) || usedCredits < 0) {
    throw new RangeError('Used credits must be a non-negative finite number.');
  }
  return Math.max(0, availableCredits - usedCredits);
}

export function calculateMaximumAffordableVotes(availableCredits) {
  if (
    typeof availableCredits !== 'number' ||
    !Number.isFinite(availableCredits) ||
    availableCredits < 0
  ) {
    throw new RangeError('Available credits must be a non-negative finite number.');
  }
  return Math.floor(Math.sqrt(availableCredits));
}

export function validateVoteAllocation(allocations, availableCredits) {
  try {
    if (
      typeof availableCredits !== 'number' ||
      !Number.isFinite(availableCredits) ||
      availableCredits < 0
    ) {
      return { valid: false, totalCost: 0, error: 'Available credits must be a non-negative number.' };
    }

    const totalCost = calculateTotalCost(allocations);
    if (totalCost > availableCredits) {
      return {
        valid: false,
        totalCost,
        error: `Allocation requires ${totalCost} credits, but only ${availableCredits} credits are available.`,
      };
    }

    return { valid: true, totalCost, error: null };
  } catch (err) {
    return { valid: false, totalCost: 0, error: err.message };
  }
}

export function calculateVotingSummary(allocations) {
  const entries = Array.isArray(allocations)
    ? allocations.map((votes, idx) => [String(idx), votes])
    : allocations && typeof allocations === 'object'
      ? Object.entries(allocations)
      : [];

  let totalVotes = 0;
  let totalCost = 0;
  const breakdown = [];

  for (const [optionId, votes] of entries) {
    const cost = calculateVoteCost(votes);
    totalVotes += votes;
    totalCost += cost;
    breakdown.push({ optionId, votes, cost });
  }

  return {
    totalVotes,
    totalCost,
    breakdown,
  };
}
