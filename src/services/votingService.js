import { supabase, isSupabaseConfigured } from '../lib/supabase';

function assertSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
}

export const votingService = {
  async getMyCredits(userId) {
    assertSupabase();
    const { data, error } = await supabase
      .from('voter_credits')
      .select('id, total_credits, used_credits, updated_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw error;
    return data || { total_credits: 0, used_credits: 0 };
  },

  async getMyEligibility(userId) {
    assertSupabase();
    const { data, error } = await supabase
      .from('voter_eligibility')
      .select('id, is_eligible, verification_status, verified_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw error;
    return data || { is_eligible: false, verification_status: 'Pending' };
  },

  async getMyVoteHistory(userId) {
    assertSupabase();
    const { data, error } = await supabase
      .from('voting_records')
      .select(`
        id,
        proposal_id,
        option_id,
        vote_count,
        credit_cost,
        created_at,
        proposals ( title ),
        proposal_options ( option_text )
      `)
      .eq('voter_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async submitVote({ requestId, proposalId, allocations }) {
    assertSupabase();
    const { data, error } = await supabase.functions.invoke('submit-vote', {
      body: {
        request_id: requestId,
        proposal_id: proposalId,
        allocations,
      },
    });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    return data;
  },

  async getProposalResults(proposalId) {
    assertSupabase();
    const { data, error } = await supabase.functions.invoke('get-voting-results', {
      body: { proposal_id: proposalId },
    });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    return data;
  },
};
