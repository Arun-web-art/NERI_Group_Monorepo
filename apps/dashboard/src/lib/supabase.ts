import { createClient } from '@supabase/supabase-js';
import { SUPABASE_STORAGE_KEY } from '@/lib/constants';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const missingVars = [
  !supabaseUrl && 'VITE_SUPABASE_URL',
  !supabaseAnonKey && 'VITE_SUPABASE_ANON_KEY',
].filter(Boolean);

if (missingVars.length > 0) {
  if (import.meta.env.MODE === 'production') {
    // In production, surface a visible error immediately rather than silently
    // creating a broken client that produces confusing CORS/network errors.
    const msg = `[NERI STARTUP ERROR] Missing required Supabase environment variables: ${missingVars.join(', ')}. Authentication will not function.`;
    console.error(msg);
    // Render a blocking error element if the DOM is available
    if (typeof document !== 'undefined') {
      const el = document.getElementById('root');
      if (el) {
        el.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;min-height:100vh;background:#07111A;color:#F06423;font-family:monospace;padding:2rem;text-align:center;">
          <div><strong>NERI Dashboard — Configuration Error</strong><br/><br/>${msg.replace('[NERI STARTUP ERROR] ', '')}<br/><br/>Contact your system administrator.</div>
        </div>`;
      }
    }
  } else {
    console.warn(`[NERI] Supabase env vars not set (${missingVars.join(', ')}) — auth features will be limited in this environment.`);
  }
}

// Create client — in production with missing vars this will fail on first auth call,
// which will be caught by the auth service error handlers and surfaced to the user.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key-invalid',
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      storage: window.localStorage,
      storageKey: SUPABASE_STORAGE_KEY,
    },
  },
);

export type SupabaseClient = typeof supabase;
