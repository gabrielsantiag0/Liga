import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as any;

    console.log('[SAVE-OUT-OF-TABLE] Salvando cotação...');

    // 1. Buscar próximo número via REST API
    const getLastRes = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/cotacoes?select=numero&order=numero.desc&limit=1`,
      {
        headers: {
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        },
      }
    );

    const lastData = await getLastRes.json() as any[];
    const nextNumber = (lastData[0]?.numero || 0) + 1;

    // 2. Inserir nova cotação
    const insertRes = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/cotacoes`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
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

    console.log('[SAVE-OUT-OF-TABLE] ✅ Cotação #' + nextNumber + ' salva!');

    return NextResponse.json({
      success: true,
      message: `Cotação #${nextNumber} registrada no histórico!`,
      numero: nextNumber,
    });
  } catch (error) {
    console.error('[SAVE-OUT-OF-TABLE] ❌ Erro:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
