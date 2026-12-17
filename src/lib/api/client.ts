import { supabase } from '@/lib/supabase/client';

export async function fetchWithAuth(
  url: string,
  options: RequestInit = {}
) {
  try {
    // Obter token JWT
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;

    if (!token) {
      throw new Error('Não autenticado');
    }

    // Adicionar Authorization header
    const headers = new Headers(options.headers || {});
    headers.set('Authorization', `Bearer ${token}`);
    headers.set('Content-Type', 'application/json');

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      // Token expirou, fazer logout
      await supabase.auth.signOut();
      window.location.href = '/login';
    }

    return response;
  } catch (err) {
    console.error('[API Client] Erro:', err);
    throw err;
  }
}
