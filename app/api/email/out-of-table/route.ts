import { generateOutOfTableEmail, OutOfTableEmailData } from '@/lib/email/templates';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as OutOfTableEmailData & { cotacao_id: string };

    console.log('[EMAIL] Gerando email de veículo fora da tabela...');
    console.log('[EMAIL] Dados:', {
      solicitante: body.solicitante_nome,
      veiculo: `${body.veiculo_marca} ${body.veiculo_modelo}`,
      ano: body.veiculo_ano,
      uf: body.veiculo_uf,
      valor: body.valor_fipe_centavos,
      motivo: body.motivo,
    });

    const { html, plainText } = generateOutOfTableEmail(body);

    // Atualizar negociação: marcar como "em_negociacao"
    if (body.cotacao_id) {
      console.log('[EMAIL] 📝 Tentando atualizar negociação "fora". Cotacao ID:', body.cotacao_id);

      const { data: updateResult, error: updateError } = await supabase
        .from('negociacoes')
        .update({
          etapa: 'em_negociacao',
          data_proposta_enviada: new Date().toISOString(),
        })
        .eq('cotacao_id', body.cotacao_id)
        .select();

      console.log('[EMAIL] 🔍 Resultado do update "fora":', {
        data: updateResult,
        error: updateError,
        cotacao_id: body.cotacao_id
      });

      if (updateError) {
        console.warn('[EMAIL] ⚠️ Aviso ao atualizar negociação:', updateError);
      } else {
        console.log('[EMAIL] ✅ Negociação "fora" atualizada para "em_negociacao"', updateResult);
      }
    }

    // TODO: Integrar com serviço de email real (Resend, SendGrid, etc)
    // Por enquanto, apenas logamos a solicitação
    console.log('[EMAIL] ✅ Email gerado com sucesso!');
    console.log('[EMAIL] Destinatário: vendedor@liga.test');
    console.log('[EMAIL] Assunto: Solicitação de Cotação - Veículo Fora da Tabela');

    return NextResponse.json({
      success: true,
      message: 'Email preparado com sucesso!',
      data: {
        solicitante_nome: body.solicitante_nome,
        solicitante_email: body.solicitante_email,
        veiculo: `${body.veiculo_marca} ${body.veiculo_modelo}`,
        ano: body.veiculo_ano,
        uf: body.veiculo_uf,
        valor_fipe: body.valor_fipe_centavos,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('[EMAIL] ❌ Erro:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao processar email' },
      { status: 500 }
    );
  }
}
