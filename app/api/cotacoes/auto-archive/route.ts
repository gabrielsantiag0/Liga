import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    console.log('[AUTO-ARCHIVE] Arquivando cotações expiradas...');

    const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // 1. Buscar cotações expiradas que ainda não estão arquivadas
    const getRes = await fetch(
      `${baseUrl}/rest/v1/cotacoes?select=id,valida_ate,arquivada&arquivada=eq.false&valida_ate=lt.${new Date().toISOString().split('T')[0]}`,
      {
        headers: {
          Authorization: `Bearer ${anonKey}`,
          apikey: anonKey!,
        },
      }
    );

    const expiredCotacoes = await getRes.json() as any[];
    console.log(`[AUTO-ARCHIVE] ${expiredCotacoes.length} cotações expiradas encontradas`);

    if (expiredCotacoes.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'Nenhuma cotação expirada',
        archived: 0,
      });
    }

    // 2. Arquivar todas as expiradas
    const expiredIds = expiredCotacoes.map(c => c.id);
    const updateRes = await fetch(
      `${baseUrl}/rest/v1/cotacoes?id=in.(${expiredIds.map(id => `"${id}"`).join(',')})`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${anonKey}`,
          apikey: anonKey!,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          arquivada: true,
          archived_at: new Date().toISOString(),
        }),
      }
    );

    if (!updateRes.ok) {
      const error = await updateRes.text();
      throw new Error(`Erro ao arquivar: ${error}`);
    }

    console.log(`[AUTO-ARCHIVE] ✅ ${expiredIds.length} cotações arquivadas automaticamente`);

    return NextResponse.json({
      success: true,
      message: `${expiredIds.length} cotação(ões) expirada(s) arquivada(s)`,
      archived: expiredIds.length,
    });
  } catch (error) {
    console.error('[AUTO-ARCHIVE] ❌ Erro:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
