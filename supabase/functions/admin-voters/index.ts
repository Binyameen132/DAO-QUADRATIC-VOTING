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

    const { data: callerProfile } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (callerProfile?.role !== 'admin') {
      return jsonResponse({ error: 'Forbidden: admin role required' }, 403);
    }

    if (req.method === 'GET') {
      const { data: voters, error: listErr } = await adminClient
        .from('profiles')
        .select('id, full_name, username, role, is_eligible, created_at')
        .order('created_at', { ascending: false });

      if (listErr) return jsonResponse({ error: listErr.message }, 500);
      return jsonResponse({ voters: voters || [] });
    }

    const { target_user_id, approve } = await req.json();
    if (!target_user_id || typeof approve !== 'boolean') {
      return jsonResponse({ error: 'target_user_id and boolean approve are required' }, 400);
    }

    const status = approve ? 'Verified' : 'Rejected';

    await adminClient
      .from('profiles')
      .update({ is_eligible: approve })
      .eq('id', target_user_id);

    await adminClient
      .from('voter_eligibility')
      .upsert({
        user_id: target_user_id,
        is_eligible: approve,
        verification_status: status,
        verified_at: approve ? new Date().toISOString() : null,
      }, { onConflict: 'user_id' });

    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: approve ? 'VOTER_APPROVED' : 'VOTER_REVOKED',
      entity_type: 'profile',
      entity_id: target_user_id,
      metadata: { is_eligible: approve, verification_status: status },
    });

    return jsonResponse({ success: true, target_user_id, is_eligible: approve });
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Internal server error' }, 500);
  }
});
