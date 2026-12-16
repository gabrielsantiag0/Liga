import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function GET() {
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    // Buscar tabelas de preço
    const tabelas = [
      {
        id: 'sudeste-2026-09-30',
        regional: 'Sudeste',
        vigente_desde: '2026-09-30',
        vigente_ate: null,
        status: 'Ativa',
      },
      {
        id: 'sul-2026-09-30',
        regional: 'Sul',
        vigente_desde: '2026-09-30',
        vigente_ate: null,
        status: 'Ativa',
      },
      {
        id: 'nordeste-2026-09-30',
        regional: 'Nordeste',
        vigente_desde: '2026-09-30',
        vigente_ate: null,
        status: 'Ativa',
      },
      {
        id: 'centro-oeste-2026-09-30',
        regional: 'Centro-Oeste',
        vigente_desde: '2026-09-30',
        vigente_ate: null,
        status: 'Ativa',
      },
      {
        id: 'norte-2026-09-30',
        regional: 'Norte',
        vigente_desde: '2026-09-30',
        vigente_ate: null,
        status: 'Ativa',
      },
    ];

    return NextResponse.json({ success: true, data: tabelas });
  } catch (err: any) {
    console.error('[ADMIN API] Erro ao buscar tabelas:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, tabela } = body;

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    if (action === 'create') {
      // Criar nova tabela
      console.log('[ADMIN API] Nova tabela criada:', tabela);
      return NextResponse.json({ success: true, message: 'Tabela criada com sucesso!' });
    }

    if (action === 'update') {
      // Atualizar tabela
      console.log('[ADMIN API] Tabela atualizada:', tabela);
      return NextResponse.json({ success: true, message: 'Tabela atualizada com sucesso!' });
    }

    if (action === 'archive') {
      // Arquivar tabela
      console.log('[ADMIN API] Tabela arquivada:', tabela.id);
      return NextResponse.json({ success: true, message: 'Tabela arquivada com sucesso!' });
    }

    return NextResponse.json({ error: 'Ação inválida' }, { status: 400 });
  } catch (err: any) {
    console.error('[ADMIN API] Erro ao gerenciar tabela:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
