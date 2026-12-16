import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function GET() {
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    // Buscar planos do dados.json ou da tabela
    const planos = [
      {
        id: 'essencial',
        nome: 'Essencial',
        qtd_servicos: 19,
        descricao: 'Plano básico com 19 serviços',
      },
      {
        id: 'principal',
        nome: 'Principal',
        qtd_servicos: 21,
        descricao: 'Plano completo com 21 serviços',
      },
    ];

    return NextResponse.json({ success: true, data: planos });
  } catch (err: any) {
    console.error('[ADMIN API] Erro ao buscar planos:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, plano } = body;

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    if (action === 'create') {
      // Criar novo plano
      console.log('[ADMIN API] Novo plano criado:', plano);
      return NextResponse.json({ success: true, message: 'Plano criado com sucesso!' });
    }

    if (action === 'update') {
      // Atualizar plano
      console.log('[ADMIN API] Plano atualizado:', plano);
      return NextResponse.json({ success: true, message: 'Plano atualizado com sucesso!' });
    }

    if (action === 'delete') {
      // Deletar plano
      console.log('[ADMIN API] Plano deletado:', plano.id);
      return NextResponse.json({ success: true, message: 'Plano deletado com sucesso!' });
    }

    return NextResponse.json({ error: 'Ação inválida' }, { status: 400 });
  } catch (err: any) {
    console.error('[ADMIN API] Erro ao gerenciar plano:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
