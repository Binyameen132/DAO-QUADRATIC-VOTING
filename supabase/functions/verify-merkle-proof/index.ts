import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { getAuthenticatedUser } from '../_shared/auth.ts';
import { verifyMerkleProof } from '../../../src/algorithms/merkleProof.js';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { user, adminClient, error } = await getAuthenticatedUser(req);
    if (error || !user || !adminClient) {
      return jsonResponse({ error: error || 'Unauthorized' }, 401);
    }

    const { batch_id, voting_record_id, proof } = await req.json();
    if (!batch_id || !voting_record_id || !Array.isArray(proof)) {
      return jsonResponse({ error: 'batch_id, voting_record_id, and proof array are required' }, 400);
    }

    const { data: batch } = await adminClient
      .from('merkle_batches')
      .select('*')
      .eq('id', batch_id)
      .eq('status', 'Finalized')
      .maybeSingle();

    if (!batch) {
      return jsonResponse({ verified: false, error: 'Finalized Merkle batch not found' }, 404);
    }

    const { data: record } = await adminClient
      .from('voting_records')
      .select('id, proposal_id, voter_id, option_id, vote_count, credit_cost')
      .eq('id', voting_record_id)
      .eq('proposal_id', batch.proposal_id)
      .maybeSingle();

    if (!record) {
      return jsonResponse({ verified: false, error: 'Voting record not found for batch' }, 404);
    }

    const verified = await verifyMerkleProof(record, proof, batch.merkle_root);

    return jsonResponse({
      verified,
      proposal_id: batch.proposal_id,
      voting_record_id,
      batch_id: batch.id,
      merkle_root: batch.merkle_root,
      algorithm_version: batch.algorithm_version,
    });
  } catch (err) {
    return jsonResponse({ verified: false, error: err instanceof Error ? err.message : 'Internal server error' }, 500);
  }
});
