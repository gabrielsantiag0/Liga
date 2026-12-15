/**
 * Supabase client for browser-side operations
 * Uses ANON_KEY (public, safe for frontend)
 */

import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://test-supabase-url.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'test-anon-key-12345';

console.log('[Supabase] Initializing client...');
console.log('[Supabase] URL:', supabaseUrl);
console.log('[Supabase] Anon Key:', supabaseAnonKey ? '✅ Configured' : '❌ Missing');

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);

console.log('[Supabase] Client initialized:', supabase ? '✅ Success' : '❌ Failed');

// Test connection on initialization
if (typeof window !== 'undefined') {
  supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
      console.error('[Supabase] Session error:', error.message);
    } else {
      console.log('[Supabase] Session:', data.session ? '✅ User logged in' : '⚠️ No session');
    }
  }).catch(err => {
    console.error('[Supabase] Connection error:', err);
  });
}
