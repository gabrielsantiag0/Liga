export interface OutOfTableEmailData {
  solicitante_nome: string;
  solicitante_email: string;
  veiculo_marca: string;
  veiculo_modelo: string;
  veiculo_ano: number;
  veiculo_uf: string;
  valor_fipe_centavos: number;
  motivo: string;
}

export function generateOutOfTableEmail(data: OutOfTableEmailData) {
  const valorFipe = (data.valor_fipe_centavos / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  const motivoTexto = 
    data.motivo === 'acima_do_teto'
      ? 'Valor FIPE acima do limite de cobertura'
      : 'Modelo não está incluído em nossos planos';

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #FFAA00 0%, #FF8800 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .info-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #ddd; }
        .info-row:last-child { border-bottom: none; }
        .label { font-weight: bold; color: #666; }
        .value { color: #333; }
        .footer { text-align: center; color: #999; font-size: 12px; padding-top: 20px; border-top: 1px solid #ddd; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⚠️ Solicitação de Cotação - Veículo Fora da Tabela</h1>
        </div>

        <div class="content">
          <h2>Informações do Solicitante</h2>
          <div class="info-row">
            <span class="label">Nome:</span>
            <span class="value">${data.solicitante_nome}</span>
          </div>
          <div class="info-row">
            <span class="label">Email:</span>
            <span class="value">${data.solicitante_email}</span>
          </div>

          <h2 style="margin-top: 30px;">Dados do Veículo</h2>
          <div class="info-row">
            <span class="label">Marca/Modelo:</span>
            <span class="value">${data.veiculo_marca} ${data.veiculo_modelo}</span>
          </div>
          <div class="info-row">
            <span class="label">Ano:</span>
            <span class="value">${data.veiculo_ano}</span>
          </div>
          <div class="info-row">
            <span class="label">Estado (UF):</span>
            <span class="value">${data.veiculo_uf}</span>
          </div>
          <div class="info-row">
            <span class="label">Valor FIPE:</span>
            <span class="value" style="color: #FFAA00; font-weight: bold;">${valorFipe}</span>
          </div>
          <div class="info-row">
            <span class="label">Motivo da Rejeição:</span>
            <span class="value" style="color: #d32f2f;">${motivoTexto}</span>
          </div>
        </div>

        <div style="background: #fff3cd; padding: 15px; border-radius: 8px; border-left: 4px solid #FFAA00; margin-bottom: 20px;">
          <strong>⚡ Próximos Passos:</strong>
          <p>Este cliente está interessado em proteção veicular. Avalie a possibilidade de uma negociação especial ou análise gerencial. Contate o cliente em breve!</p>
        </div>

        <div class="footer">
          <p>Sistema LIGA Proteção Veicular | Gerado automaticamente em ${new Date().toLocaleString('pt-BR')}</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const plainText = `
⚠️ SOLICITAÇÃO DE COTAÇÃO - VEÍCULO FORA DA TABELA

INFORMAÇÕES DO SOLICITANTE:
Nome: ${data.solicitante_nome}
Email: ${data.solicitante_email}

DADOS DO VEÍCULO:
Marca/Modelo: ${data.veiculo_marca} ${data.veiculo_modelo}
Ano: ${data.veiculo_ano}
Estado: ${data.veiculo_uf}
Valor FIPE: ${valorFipe}
Motivo: ${motivoTexto}

PRÓXIMOS PASSOS:
Este cliente está interessado em proteção veicular. Avalie a possibilidade de uma negociação especial ou análise gerencial. Contate o cliente em breve!

Gerado em ${new Date().toLocaleString('pt-BR')}
Sistema LIGA Proteção Veicular
  `;

  return { html: html.trim(), plainText: plainText.trim() };
}
