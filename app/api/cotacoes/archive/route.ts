import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { ids: string[] };

    if (!body.ids || body.ids.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Nenhuma cotação selecionada' },
        { status: 400 }
      );
    }

    console.log('[ARCHIVE] Arquivando cotações:', body.ids);

    // Cliente de servidor com permissão admin
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { error } = await supabase
      .from('cotacoes')
      .update({ arquivada: true, archived_at: new Date().toISOString() })
      .in('id', body.ids);

    if (error) throw error;

    console.log('[ARCHIVE] ✅ Cotações arquivadas com sucesso');

    return NextResponse.json({
      success: true,
      message: `${body.ids.length} cotação(ões) arquivada(s)`,
    });
  } catch (error) {
    console.error('[ARCHIVE] ❌ Erro:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao arquivar cotações' },
      { status: 500 }
    );
  }
}
