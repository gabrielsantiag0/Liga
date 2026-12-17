import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ uuid: string }> }
) {
  try {
    const { uuid } = await params;

    console.log('[NEGOCIACOES STATUS] Verificando status:', uuid);

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    // Buscar negociação por cotacao_id
    const { data, error } = await supabase
      .from('negociacoes')
      .select('resposta_cliente, etapa, data_aceitacao, data_rejeicao, plano_aceito')
      .eq('cotacao_id', uuid)
      .single();

    if (error || !data) {
      console.log('[NEGOCIACOES STATUS] ⚠️ Negociação não encontrada');
      return NextResponse.json({
        success: true,
        respondida: false,
      });
    }

    const respondida = data.resposta_cliente !== null;
    const resposta = data.resposta_cliente;

    console.log('[NEGOCIACOES STATUS] ✅ Status:', {
      respondida,
      resposta,
      etapa: data.etapa
    });

    return NextResponse.json({
      success: true,
      respondida,
      resposta,
      etapa: data.etapa,
      plano_aceito: data.plano_aceito,
      data_aceitacao: data.data_aceitacao,
      data_rejeicao: data.data_rejeicao,
    });
  } catch (error) {
    console.error('[NEGOCIACOES STATUS] ❌ Erro:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao verificar status' },
      { status: 500 }
    );
  }
}
