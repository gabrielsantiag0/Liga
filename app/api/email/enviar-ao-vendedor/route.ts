import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  try {
    const { vendedorEmail, cotacaoNumero, marca, modelo, ano, uf, usuario } = await req.json();

    console.log('[EMAIL/VENDEDOR] Enviando email ao vendedor:', vendedorEmail);

    const html = `
      <div style="font-family: Arial, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 24px;">Nova Cotação Criada!</h1>
          </div>

          <!-- Body -->
          <div style="padding: 30px;">
            <p style="color: #333; font-size: 16px;">Olá,</p>
            <p style="color: #666; line-height: 1.6;">Uma nova cotação foi criada no sistema:</p>

            <div style="background: #f5f5f5; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0 0 10px 0; color: #666;"><strong>Cotação:</strong> #${cotacaoNumero}</p>
              <p style="margin: 0 0 10px 0; color: #666;"><strong>Veículo:</strong> ${marca} ${modelo} (${ano})</p>
              <p style="margin: 0 0 10px 0; color: #666;"><strong>UF:</strong> ${uf}</p>
              <p style="margin: 0; color: #666;"><strong>Solicitante:</strong> ${usuario}</p>
            </div>

            <p style="color: #666; line-height: 1.6; margin-top: 20px;">Acesse o sistema para visualizar os detalhes completos da cotação e enviar a proposta ao cliente.</p>
          </div>

          <!-- Footer -->
          <div style="background: #f5f5f5; padding: 20px; text-align: center; border-top: 1px solid #ddd;">
            <p style="margin: 0; color: #999; font-size: 12px;">© 2026 LIGA Quotation. Todos os direitos reservados.</p>
          </div>
        </div>
      </div>
    `;

    const response = await resend.emails.send({
      from: 'cotacoes@liga.com',
      to: vendedorEmail,
      subject: `📋 Nova Cotação: ${marca} ${modelo} (#${cotacaoNumero})`,
      html
    });

    console.log('[EMAIL/VENDEDOR] ✅ Email enviado:', response);

    const messageId = (response && 'id' in response ? (response as any).id : null) || 'enviado';
    return NextResponse.json({ success: true, messageId });
  } catch (err) {
    console.error('[EMAIL/VENDEDOR] Erro:', err);
    return NextResponse.json(
      { success: false, error: 'Erro ao enviar email' },
      { status: 500 }
    );
  }
}
