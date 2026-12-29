import { supabase, isSupabaseConfigured } from '../lib/supabase';

function assertSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
}

export const proposalService = {
  async listProposals() {
    assertSupabase();
    const { data, error } = await supabase
      .from('proposals')
      .select(`
        id,
        title,
        description,
        category,
        status,
        created_by,
        start_at,
        end_at,
        created_at,
        proposal_options (
          id,
          option_text,
          display_order
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map((p) => ({
      ...p,
      proposal_options: [...(p.proposal_options || [])].sort(
        (a, b) => a.display_order - b.display_order
      ),
    }));
  },

  async getProposalById(id) {
    assertSupabase();
    const { data, error } = await supabase
      .from('proposals')
      .select(`
        id,
        title,
        description,
        category,
        status,
        created_by,
        start_at,
        end_at,
        created_at,
        proposal_options (
          id,
          option_text,
          display_order
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    return {
      ...data,
      proposal_options: [...(data.proposal_options || [])].sort(
        (a, b) => a.display_order - b.display_order
      ),
    };
  },
};
