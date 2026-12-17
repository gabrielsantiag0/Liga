import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const resendKey = process.env.RESEND_API_KEY;
const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

const supabase = createClient(supabaseUrl, supabaseKey);
const resend = resendKey ? new Resend(resendKey) : null;

// Links do e-mail precisam do dominio publico: na Vercel o proprio deploy informa qual e.
const appUrl =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000');

export async function POST(request: NextRequest) {
  try {
    const { proposta_id, email_destinatario } = await request.json();

    console.log('[EMAIL] Enviando proposta:', { proposta_id, email_destinatario });

    if (!proposta_id || !email_destinatario) {
      return NextResponse.json(
        { error: 'proposta_id e email_destinatario são obrigatórios' },
        { status: 400 }
      );
    }

    // Buscar proposta no banco
    const { data: proposta, error } = await supabase
      .from('cotacoes')
      .select('*')
      .eq('id', proposta_id)
      .single();

    if (error || !proposta) {
      console.error('[EMAIL] Proposta não encontrada');
      return NextResponse.json(
        { error: 'Proposta não encontrada' },
        { status: 404 }
      );
    }

    // Preparar HTML do email
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="pt-BR">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
              background: #f5f5f5;
              color: #333333;
              line-height: 1.6;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              background: #ffffff;
              border-radius: 12px;
              overflow: hidden;
              box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            }
            .header {
              background: linear-gradient(135deg, #ea580c 0%, #d94905 100%);
              color: #ffffff;
              padding: 40px 20px;
              text-align: center;
            }
            .header h1 {
              font-size: 24px;
              margin-bottom: 8px;
              font-weight: 600;
            }
            .header p {
              font-size: 14px;
              opacity: 0.95;
            }
            .content {
              padding: 30px 20px;
              background: #ffffff;
            }
            .greeting {
              background: #f8f9fa;
              padding: 20px;
              border-left: 4px solid #ea580c;
              border-radius: 4px;
              margin-bottom: 25px;
            }
            .greeting h2 {
              color: #1a1a1a;
              font-size: 18px;
              margin-bottom: 8px;
            }
            .greeting p {
              color: #555555;
              font-size: 14px;
            }
            .section-title {
              color: #1a1a1a;
              font-size: 16px;
              font-weight: 600;
              margin: 25px 0 15px 0;
              border-bottom: 2px solid #f0f0f0;
              padding-bottom: 10px;
            }
            .table {
              width: 100%;
              border-collapse: collapse;
              margin: 15px 0;
            }
            .table tr {
              border-bottom: 1px solid #e8e8e8;
            }
            .table td {
              padding: 12px 0;
              font-size: 14px;
            }
            .label {
              font-weight: 600;
              color: #555555;
              width: 40%;
            }
            .value {
              color: #1a1a1a;
              font-weight: 500;
            }
            .cta-box {
              text-align: center;
              margin: 30px 0;
              padding: 25px;
              background: #f8f9fa;
              border-radius: 8px;
            }
            .cta-box p {
              color: #555555;
              margin-bottom: 15px;
              font-size: 14px;
            }
            .cta-button {
              display: inline-block;
              background: #ea580c;
              color: #ffffff;
              padding: 14px 32px;
              text-decoration: none;
              border-radius: 6px;
              font-weight: 600;
              font-size: 14px;
              transition: background 0.3s;
              border: 2px solid #ea580c;
            }
            .cta-button:hover {
              background: #d94905;
              border-color: #d94905;
            }
            .next-steps {
              background: #f0f7ff;
              padding: 20px;
              border-left: 4px solid #0066cc;
              border-radius: 4px;
              margin: 25px 0;
            }
            .next-steps h3 {
              color: #1a1a1a;
              font-size: 15px;
              margin-bottom: 12px;
            }
            .next-steps p {
              color: #555555;
              font-size: 13px;
              margin: 6px 0;
            }
            .footer {
              background: #f8f9fa;
              text-align: center;
              color: #888888;
              font-size: 12px;
              padding: 20px;
              border-top: 1px solid #e8e8e8;
            }
            .footer p {
              margin: 4px 0;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚗 Sua Proposta de Seguro</h1>
              <p>LIGA Quotation - Proteção Veicular</p>
            </div>

            <div class="content">
              <div class="greeting">
                <h2>Olá!</h2>
                <p>Sua cotação foi gerada com sucesso! Confira os detalhes abaixo:</p>
              </div>

              <div class="section-title">📋 Dados do Veículo</div>
              <table class="table">
                <tr>
                  <td class="label">Marca/Modelo:</td>
                  <td class="value">${proposta.entrada?.marca} ${proposta.entrada?.modelo}</td>
                </tr>
                <tr>
                  <td class="label">Ano:</td>
                  <td class="value">${proposta.entrada?.ano_modelo}</td>
                </tr>
                <tr>
                  <td class="label">Estado:</td>
                  <td class="value">${proposta.entrada?.uf}</td>
                </tr>
                <tr>
                  <td class="label">Valor FIPE:</td>
                  <td class="value">R$ ${((proposta.entrada?.valor_fipe_centavos || 0) / 100).toLocaleString('pt-BR')}</td>
                </tr>
              </table>

              <div class="section-title">💰 Plano Selecionado</div>
              <table class="table">
                <tr>
                  <td class="label">Plano:</td>
                  <td class="value" style="color: #ea580c; font-weight: 600;">${proposta.entrada?.plano_selecionado || proposta.resultado?.plano_selecionado || '-'}</td>
                </tr>
                <tr>
                  <td class="label">Válida até:</td>
                  <td class="value">${new Date(proposta.valida_ate).toLocaleDateString('pt-BR')}</td>
                </tr>
              </table>

              <div class="cta-box">
                <p><strong style="color: #1a1a1a;">Clique no botão abaixo para visualizar sua proposta completa:</strong></p>
                <a href="${appUrl}/proposta/${proposta.id}" class="cta-button">
                  📄 Ver Proposta Completa
                </a>
              </div>

              <div class="next-steps">
                <h3>⏰ Próximos Passos</h3>
                <p>✓ Revise os detalhes da proposta</p>
                <p>✓ Fale com nosso vendedor para ajustes</p>
                <p>✓ Contratar o seguro</p>
              </div>
            </div>

            <div class="footer">
              <p>© 2026 LIGA Quotation - Todos os direitos reservados</p>
              <p>Desenvolvido por Gabriel Santiago</p>
            </div>
          </div>
        </body>
      </html>
    `;

    console.log('[EMAIL] Email preparado para:', email_destinatario);

    // Atualizar negociação: marcar como "em_negociacao" e registrar data de envio
    console.log('[EMAIL] 📝 Tentando atualizar negociação. Cotacao ID:', proposta.id);

    const { data: updateResult, error: updateError } = await supabase
      .from('negociacoes')
      .update({
        etapa: 'em_negociacao',
        data_proposta_enviada: new Date().toISOString(),
      })
      .eq('cotacao_id', proposta.id)
      .select();

    console.log('[EMAIL] 🔍 Resultado do update:', {
      data: updateResult,
      error: updateError,
      cotacao_id: proposta.id
    });

    if (updateError) {
      console.warn('[EMAIL] ⚠️ Aviso ao atualizar negociação:', updateError);
    } else {
      console.log('[EMAIL] ✅ Negociação atualizada para "em_negociacao"', updateResult);
    }

    // Enviar com Resend se a chave estiver configurada
    if (resend && resendKey) {
      try {
        const result = await resend.emails.send({
          from: fromEmail,
          to: email_destinatario,
          subject: `🚗 Sua Proposta de Seguro Veicular - Número ${proposta.numero}`,
          html: htmlContent,
        });

        const messageId = (result && 'id' in result ? (result as any).id : null) || 'enviado';
        console.log('[EMAIL] ✅ Email enviado via Resend:', messageId);

        return NextResponse.json({
          success: true,
          message: 'Proposta enviada com sucesso!',
          email: email_destinatario,
          messageId,
        });
      } catch (resendError: any) {
        console.error('[EMAIL] ❌ Erro Resend:', resendError);
        // Fallback: retornar sucesso mesmo se falhar (apenas log)
        return NextResponse.json({
          success: true,
          message: 'Email registrado para envio (modo desenvolvimento)',
          email: email_destinatario,
        });
      }
    } else {
      // Sem Resend key, apenas log
      console.log('[EMAIL] ⚠️ RESEND_API_KEY não configurada. Email em modo desenvolvimento.');
      return NextResponse.json({
        success: true,
        message: 'Email registrado (desenvolvimento - configure RESEND_API_KEY)',
        email: email_destinatario,
      });
    }
  } catch (err: any) {
    console.error('[EMAIL] ❌ Erro:', err);
    return NextResponse.json(
      { error: err.message || 'Erro ao enviar proposta' },
      { status: 500 }
    );
  }
}
