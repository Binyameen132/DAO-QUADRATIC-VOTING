import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { getAuthenticatedUser } from '../_shared/auth.ts';
import { MerkleTree } from '../../../src/algorithms/merkleTree.js';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { user, adminClient, error } = await getAuthenticatedUser(req);
    if (error || !user || !adminClient) {
      return jsonResponse({ error: error || 'Unauthorized' }, 401);
    }

    const { data: callerProfile } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (callerProfile?.role !== 'admin') {
      return jsonResponse({ error: 'Forbidden: admin role required' }, 403);
    }

    const { proposal_id } = await req.json();
    if (!proposal_id) {
      return jsonResponse({ error: 'proposal_id is required' }, 400);
    }

    const { data: proposal } = await adminClient
      .from('proposals')
      .select('id, status, end_at')
      .eq('id', proposal_id)
      .single();

    if (!proposal) {
      return jsonResponse({ error: 'Proposal not found' }, 404);
    }
    if (proposal.status !== 'Active') {
      return jsonResponse({ error: 'Proposal is already closed or not active' }, 409);
    }

    const { data: updated } = await adminClient
      .from('proposals')
      .update({ status: 'Closed' })
      .eq('id', proposal_id)
      .eq('status', 'Active')
      .select('id')
      .maybeSingle();

    if (!updated) {
      return jsonResponse({ error: 'Proposal was already closed concurrently' }, 409);
    }

    const { data: records } = await adminClient
      .from('voting_records')
      .select('id, proposal_id, voter_id, option_id, vote_count, credit_cost, created_at')
      .eq('proposal_id', proposal_id)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true });

    const voteRecords = records || [];
    const earlyClose = new Date(proposal.end_at).getTime() > Date.now();

    if (voteRecords.length === 0) {
      await adminClient.from('audit_logs').insert({
        actor_id: user.id,
        action: 'PROPOSAL_CLOSED_NO_VOTES',
        entity_type: 'proposal',
        entity_id: proposal_id,
        metadata: { early_close: earlyClose, leaf_count: 0 },
      });
      return jsonResponse({
        success: true,
        proposal_id,
        status: 'Closed',
        batch_id: null,
        message: 'Proposal closed with 0 votes; no Merkle root generated.',
      });
    }

    const tree = await MerkleTree.fromRecords(voteRecords);
    const root = tree.getRoot();

    const { data: batch, error: batchErr } = await adminClient
      .from('merkle_batches')
      .insert({
        proposal_id,
        merkle_root: root,
        leaf_count: voteRecords.length,
        algorithm_version: 'sha256-merkle-v2',
        status: 'Finalized',
        finalized_at: new Date().toISOString(),
      })
      .select('id')
      .single();

    if (batchErr || !batch) {
      return jsonResponse({ error: batchErr?.message || 'Failed to store Merkle batch' }, 500);
    }

    const leafRows = voteRecords.map((r: { id: string }, idx: number) => ({
      batch_id: batch.id,
      voting_record_id: r.id,
      leaf_index: idx,
      leaf_hash: tree.leaves[idx],
    }));

    await adminClient.from('merkle_leaves').insert(leafRows);

    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'PROPOSAL_CLOSED_AND_FINALIZED',
      entity_type: 'proposal',
      entity_id: proposal_id,
      metadata: {
        early_close: earlyClose,
        batch_id: batch.id,
        merkle_root: root,
        leaf_count: voteRecords.length,
        algorithm_version: 'sha256-merkle-v2',
      },
    });

    return jsonResponse({
      success: true,
      proposal_id,
      status: 'Closed',
      batch_id: batch.id,
      merkle_root: root,
      leaf_count: voteRecords.length,
      algorithm_version: 'sha256-merkle-v2',
    });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Internal server error' }, 500);
  }
});
