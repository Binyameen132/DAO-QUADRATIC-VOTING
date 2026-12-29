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

    const { proposal_id } = await req.json();
    if (!proposal_id) {
      return jsonResponse({ error: 'proposal_id is required' }, 400);
    }

    const { data: proposal, error: propErr } = await adminClient
      .from('proposals')
      .select('id, title, status, end_at, proposal_options(id, option_text, display_order)')
      .eq('id', proposal_id)
      .single();

    if (propErr || !proposal) {
      return jsonResponse({ error: 'Proposal not found' }, 404);
    }

    const { data: records, error: recErr } = await adminClient
      .from('voting_records')
      .select('option_id, vote_count, credit_cost')
      .eq('proposal_id', proposal_id);

    if (recErr) {
      return jsonResponse({ error: recErr.message }, 500);
    }

    const totals = new Map<string, { votes: number; credits: number }>();
    for (const r of records || []) {
      const prev = totals.get(r.option_id) || { votes: 0, credits: 0 };
      totals.set(r.option_id, {
        votes: prev.votes + r.vote_count,
        credits: prev.credits + r.credit_cost,
      });
    }

    const options = (proposal.proposal_options || [])
      .sort((a: { display_order: number }, b: { display_order: number }) => a.display_order - b.display_order)
      .map((opt: { id: string; option_text: string }) => ({
        id: opt.id,
        label: opt.option_text,
        votes: totals.get(opt.id)?.votes || 0,
        credits: totals.get(opt.id)?.credits || 0,
      }));

    return jsonResponse({
      proposal_id: proposal.id,
      title: proposal.title,
      status: proposal.status,
      is_final: proposal.status !== 'Active',
      options,
    });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Internal server error' }, 500);
  }
});
