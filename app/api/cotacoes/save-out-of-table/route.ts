import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as any;

    console.log('[SAVE-OUT-OF-TABLE] Salvando cotação...');

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

    // 1. Buscar próximo número via REST API
    const getLastRes = await fetch(
      `${supabaseUrl}/rest/v1/cotacoes?select=numero&order=numero.desc&limit=1`,
      {
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
        },
      }
    );

    const lastData = await getLastRes.json() as any[];
    const nextNumber = (lastData[0]?.numero || 0) + 1;

    // 2. Inserir nova cotação
    const insertRes = await fetch(
      `${supabaseUrl}/rest/v1/cotacoes`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          numero: nextNumber,
          data_calculo: new Date().toISOString(),
          entrada: body.entrada,
          resultado: body.resultado,
          valida_ate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split('T')[0],
          arquivada: false,
        }),
      }
    );

    if (!insertRes.ok) {
      const error = await insertRes.text();
      console.error('[SAVE-OUT-OF-TABLE] ❌ Erro API:', error);
      throw new Error(`Erro ao inserir: ${error}`);
    }

    const cotacaoData = await insertRes.json() as any[];
    const cotacaoId = cotacaoData?.[0]?.id;

    console.log('[SAVE-OUT-OF-TABLE] ✅ Cotação #' + nextNumber + ' salva! ID:', cotacaoId);

    // Criar negociação automaticamente
    const negInsertRes = await fetch(
      `${supabaseUrl}/rest/v1/negociacoes`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cotacao_id: cotacaoId, // Vincular à cotação criada
          vendedor_id: body.user_id || null,
          cliente_nome: 'Cliente',
          cliente_email: body.cliente_email || 'nao-informado@example.com',
          cliente_celular: body.cliente_celular || '',
          veiculo_marca: body.entrada?.marca || body.veiculo_marca || '',
          veiculo_modelo: body.entrada?.modelo || body.veiculo_modelo || '',
          veiculo_uf: body.entrada?.uf || body.veiculo_uf || '',
          etapa: 'novo_lead',
        }),
      }
    );

    if (!negInsertRes.ok) {
      console.warn('[SAVE-OUT-OF-TABLE] ⚠️ Erro ao criar negociação:', await negInsertRes.text());
      // Não retorna erro pois a cotação foi salva
    }

    return NextResponse.json({
      success: true,
      message: `Cotação #${nextNumber} registrada no histórico!`,
      numero: nextNumber,
      cotacao_id: cotacaoId,
    });
  } catch (error) {
    console.error('[SAVE-OUT-OF-TABLE] ❌ Erro:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
