import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth/middleware';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function GET(request: NextRequest) {
  try {
    // Apenas admins
    const { user, error } = await verifyAuth(request);
    if (error || !user || user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Acesso negado. Apenas admins podem listar usuários.' },
        { status: 403 }
      );
    }

    console.log('[ADMIN API] Buscando usuários da tabela usuarios...');

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    // Buscar usuários da tabela usuarios com seus roles (perfil)
    const { data, error: dbError } = await supabase
      .from('usuarios')
      .select('id, email, nome, perfil, created_at, ativo');

    if (dbError) {
      console.error('[ADMIN API] Erro ao buscar usuários:', dbError);
      return NextResponse.json({ error: dbError.message }, { status: 500 });
    }

    console.log('[ADMIN API] ✅ Usuários encontrados:', data?.length || 0);
    console.log('[ADMIN API] Dados completos:', JSON.stringify(data, null, 2));

    return NextResponse.json({
      success: true,
      usuarios: data?.map((user) => ({
        id: user.id,
        email: user.email,
        nome: user.nome,
        created_at: user.created_at,
        role: user.perfil || 'vendedor',
        ativo: user.ativo !== false,
        confirmed: true,
      })) || [],
    });
  } catch (err: any) {
    console.error('[ADMIN API] Erro:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
