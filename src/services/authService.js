import { supabase, isSupabaseConfigured } from '../lib/supabase';

function assertSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Check your .env file.');
  }
}

export const authService = {
  async signUp({ email, password, fullName, username }) {
    assertSupabase();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          username: username || null,
        },
      },
    });
    if (error) throw error;
    return data;
  },

  async signIn({ email, password }) {
    assertSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  },

  async signOut() {
    assertSupabase();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getProfile(userId) {
    assertSupabase();
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, full_name, avatar_url, bio, role, is_eligible, created_at, updated_at')
      .eq('id', userId)
      .single();
    if (error) throw error;
    return data;
  },

  async updateProfile(userId, { full_name, username, bio }) {
    assertSupabase();
    const { data, error } = await supabase
      .from('profiles')
      .update({
        full_name,
        username: username || null,
        bio: bio || null,
      })
      .eq('id', userId)
      .select('id, username, full_name, avatar_url, bio, role, is_eligible, created_at, updated_at')
      .single();
    if (error) throw error;
    return data;
  },
};
