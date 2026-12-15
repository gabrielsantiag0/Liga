/**
 * Supabase client for browser-side operations
 * Uses ANON_KEY (public, safe for frontend)
 */

import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://test-supabase-url.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'test-anon-key-12345';

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
