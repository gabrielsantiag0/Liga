import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function POST(req: NextRequest) {
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  });
  try {
    const { cotacao_id, resposta, plano_aceito, motivo_rejeicao } = await req.json();

    console.log('[NEGOCIACOES API] Respondendo cotação:', {
      cotacao_id,
      resposta,
      plano_aceito
    });

    if (!cotacao_id || !resposta) {
      return NextResponse.json(
        { success: false, error: 'cotacao_id e resposta são obrigatórios' },
        { status: 400 }
      );
    }

    if (!['aceita', 'rejeita'].includes(resposta)) {
      return NextResponse.json(
        { success: false, error: 'resposta deve ser "aceita" ou "rejeita"' },
        { status: 400 }
      );
    }

    const updateData: any = {
      resposta_cliente: resposta,
      etapa: resposta === 'aceita' ? 'venda' : 'perdida',
    };

    if (resposta === 'aceita') {
      updateData.data_aceitacao = new Date().toISOString();
      updateData.plano_aceito = plano_aceito;
    } else {
      updateData.data_rejeicao = new Date().toISOString();
      if (motivo_rejeicao) {
        updateData.motivo_rejeicao = motivo_rejeicao;
      }
    }

    // Atualizar negociação
    const { data, error } = await supabase
      .from('negociacoes')
      .update(updateData)
      .eq('cotacao_id', cotacao_id)
      .select();

    if (error) {
      console.error('[NEGOCIACOES API] ❌ Erro ao atualizar negociação:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
        cotacao_id,
        updateData
      });
      throw new Error(`Erro ao atualizar: ${error.message}`);
    }

    console.log('[NEGOCIACOES API] ✅ Negociação atualizada:', data);

    // Criar notificação para o vendedor
    if (data && data[0]) {
      const negociacao = data[0];
      const titulo = resposta === 'aceita'
        ? `✅ Proposta Aceita - ${negociacao.veiculo_marca}`
        : `❌ Proposta Rejeitada - ${negociacao.veiculo_marca}`;

      const mensagem = resposta === 'aceita'
        ? `${negociacao.cliente_nome} aceitou sua proposta! Plano: ${plano_aceito}`
        : `${negociacao.cliente_nome} rejeitou sua proposta.`;

      await supabase
        .from('notificacoes')
        .insert({
          usuario_id: negociacao.vendedor_id,
          tipo: 'cotacao',
          titulo,
          mensagem,
          lida: false
        });

      console.log('[NEGOCIACOES API] 🔔 Notificação criada para vendedor:', negociacao.vendedor_id);
    }

    return NextResponse.json({
      success: true,
      message: resposta === 'aceita'
        ? 'Proposta aceita! Em breve entraremos em contato.'
        : 'Proposta rejeitada. Obrigado pelo interesse!',
      negociacao: data?.[0]
    });
  } catch (error) {
    console.error('[NEGOCIACOES API] Erro:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao processar resposta' },
      { status: 500 }
    );
  }
}
