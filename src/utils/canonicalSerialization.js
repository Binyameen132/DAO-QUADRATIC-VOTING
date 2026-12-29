/**
 * Canonical Serialization for Governance Voting Records.
 *
 * Ensures that the same logical voting record always produces the exact same
 * UTF-8 string regardless of object property insertion order.
 *
 * Privacy note: Including a voter reference in a Merkle Tree proves data
 * inclusion and integrity, NOT voter anonymity or zero-knowledge privacy.
 */

const REQUIRED_FIELDS = ['proposal_id', 'voter_id', 'option_id', 'vote_count', 'credit_cost'];

export function validateVotingRecord(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    throw new TypeError('Voting record must be a non-null plain object.');
  }

  for (const field of REQUIRED_FIELDS) {
    if (record[field] === undefined || record[field] === null || record[field] === '') {
      throw new Error(`Missing required voting record field: ${field}`);
    }
  }

  if (!Number.isInteger(record.vote_count) || record.vote_count <= 0) {
    throw new RangeError('vote_count must be a positive integer.');
  }

  if (!Number.isInteger(record.credit_cost) || record.credit_cost !== record.vote_count * record.vote_count) {
    throw new RangeError('credit_cost must equal vote_count * vote_count.');
  }
}

export function serializeVotingRecord(record) {
  validateVotingRecord(record);

  const canonical = {
    credit_cost: Number(record.credit_cost),
    option_id: String(record.option_id),
    proposal_id: String(record.proposal_id),
    vote_count: Number(record.vote_count),
    voter_id: String(record.voter_id),
  };

  if (record.id !== undefined && record.id !== null) {
    return JSON.stringify({
      id: String(record.id),
      ...canonical,
    });
  }

  return JSON.stringify(canonical);
}
