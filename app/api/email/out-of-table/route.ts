import { generateOutOfTableEmail, OutOfTableEmailData } from '@/lib/email/templates';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as OutOfTableEmailData;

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
