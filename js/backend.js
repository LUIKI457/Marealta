import { createClient } from '@supabase/supabase-js';
import { CONFIG } from './config.js?v=20261128k';

// Cliente com chave PÚBLICA. A segurança real vem do RLS e das funções no servidor.
export const supabase = createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey, {
  auth: { persistSession: true, autoRefreshToken: true },
});

export const signUp = (email, password) => supabase.auth.signUp({ email, password });
export const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password });
export const signOut = () => supabase.auth.signOut();
// Personagem é somente leitura para o cliente; moedas/xp só mudam no servidor.
export const loadCharacter = () => supabase.from('characters').select('*').single();
export const savePosition = (x, y) => supabase.rpc('save_position', { p_x: x, p_y: y });
