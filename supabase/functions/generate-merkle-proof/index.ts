import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { getAuthenticatedUser } from '../_shared/auth.ts';
import { MerkleTree } from '../../../src/algorithms/merkleTree.js';
import { generateMerkleProof } from '../../../src/algorithms/merkleProof.js';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { user, adminClient, error } = await getAuthenticatedUser(req);
    if (error || !user || !adminClient) {
      return jsonResponse({ error: error || 'Unauthorized' }, 401);
    }

    const { proposal_id, voting_record_id } = await req.json();
    if (!proposal_id || !voting_record_id) {
      return jsonResponse({ error: 'proposal_id and voting_record_id are required' }, 400);
    }

    const { data: batch } = await adminClient
      .from('merkle_batches')
      .select('*')
      .eq('proposal_id', proposal_id)
      .eq('status', 'Finalized')
      .order('finalized_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!batch) {
      return jsonResponse({ error: 'No finalized Merkle snapshot exists for this proposal yet.' }, 404);
    }

    const { data: records, error: recErr } = await adminClient
      .from('voting_records')
      .select('id, proposal_id, voter_id, option_id, vote_count, credit_cost, created_at')
      .eq('proposal_id', proposal_id)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true });

    if (recErr || !records) {
      return jsonResponse({ error: 'Unable to load voting records' }, 500);
    }

    const leafIndex = records.findIndex((r: { id: string }) => r.id === voting_record_id);
    if (leafIndex === -1) {
      return jsonResponse({ error: 'Voting record not found in this proposal' }, 404);
    }

    const tree = await MerkleTree.fromRecords(records);
    const proof = generateMerkleProof(tree, leafIndex);

    return jsonResponse({
      proposal_id,
      voting_record_id,
      batch_id: batch.id,
      merkle_root: batch.merkle_root,
      leaf_index: leafIndex,
      proof,
      algorithm_version: batch.algorithm_version,
    });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Internal server error' }, 500);
  }
});
