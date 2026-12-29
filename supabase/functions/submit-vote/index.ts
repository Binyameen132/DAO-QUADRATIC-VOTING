import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { getAuthenticatedUser } from '../_shared/auth.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { user, adminClient, error } = await getAuthenticatedUser(req);
    if (error || !user || !adminClient) {
      return jsonResponse({ error: error || 'Unauthorized' }, 401);
    }

    const body = await req.json();
    const { request_id, proposal_id, allocations } = body ?? {};

    if (!request_id || !proposal_id || !Array.isArray(allocations) || allocations.length === 0) {
      return jsonResponse({ error: 'Invalid request payload.' }, 400);
    }

    const { data, error: rpcError } = await adminClient.rpc('submit_quadratic_vote', {
      p_request_id: request_id,
      p_voter_id: user.id,
      p_proposal_id: proposal_id,
      p_allocations: allocations,
    });

    if (rpcError) {
      return jsonResponse({ error: rpcError.message }, 400);
    }

    return jsonResponse(data, 200);
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Internal server error' }, 500);
  }
});
