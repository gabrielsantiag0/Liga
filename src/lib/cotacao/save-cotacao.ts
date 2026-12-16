import { supabase } from '@/lib/supabase/client';

interface SaveCotacaoParams {
  marca: string;
  modelo: string;
  ano_modelo: number;
  uf: string;
  valor_fipe_centavos: number;
  resultado: any;
  valida_ate: string;
  plano_selecionado?: string; // Plano escolhido pelo vendedor
}

export async function saveCotacao(params: SaveCotacaoParams) {
  try {
    console.log('[SAVE-COTACAO] Iniciando salvamento...');

    // Pegar user_id do Supabase
    const { data: { user } } = await supabase.auth.getUser();

    if (!user?.id) {
      throw new Error('Usuário não autenticado');
    }

    console.log('[SAVE-COTACAO] Usuário:', user.email);

    // Chamar API
    const response = await fetch('/api/cotacoes/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...params,
        user_id: user.id,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Erro ao salvar cotação');
    }

    const result = await response.json();
    console.log('[SAVE-COTACAO] ✅ Cotação salva! Número:', result.cotacao?.numero);

    return result.cotacao;
  } catch (err: any) {
    console.error('[SAVE-COTACAO] ❌ Erro:', err.message);
    throw err;
  }
}
