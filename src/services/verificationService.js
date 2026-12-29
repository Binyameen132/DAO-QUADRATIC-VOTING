import { supabase, isSupabaseConfigured } from '../lib/supabase';

function assertSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
}

export const verificationService = {
  async listAuditLogs() {
    assertSupabase();
    const { data, error } = await supabase
      .from('audit_logs')
      .select('id, actor_id, action, entity_type, entity_id, metadata, created_at')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    return data || [];
  },

  async listMerkleBatches() {
    assertSupabase();
    const { data, error } = await supabase
      .from('merkle_batches')
      .select('id, proposal_id, merkle_root, leaf_count, algorithm_version, status, created_at, finalized_at')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async generateProof(proposalId, votingRecordId) {
    assertSupabase();
    const { data, error } = await supabase.functions.invoke('generate-merkle-proof', {
      body: { proposal_id: proposalId, voting_record_id: votingRecordId },
    });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    return data;
  },

  async verifyProof({ batchId, votingRecordId, proof }) {
    assertSupabase();
    const { data, error } = await supabase.functions.invoke('verify-merkle-proof', {
      body: { batch_id: batchId, voting_record_id: votingRecordId, proof },
    });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    return data;
  },
};
