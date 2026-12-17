import { supabase } from '@/lib/supabase/client';

export async function fetchWithAuth(
  url: string,
  options?: RequestInit
): Promise<Response> {
  try {
    const session = await supabase.auth.getSession();
    const token = session.data.session?.access_token;

    if (!token) {
      throw new Error('Sem autenticação');
    }

    const headers = {
      ...options?.headers,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    return fetch(url, {
      ...options,
      headers,
    });
  } catch (error) {
    console.error('[FETCH] Erro:', error);
    throw error;
  }
}
