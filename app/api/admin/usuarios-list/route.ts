import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function GET() {
  try {
    console.log('[ADMIN API] Buscando usuários da tabela usuarios...');

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    // Buscar usuários da tabela usuarios com seus roles (perfil)
    const { data, error } = await supabase
      .from('usuarios')
      .select('id, email, perfil, created_at, ativo');

    if (error) {
      console.error('[ADMIN API] Erro ao buscar usuários:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    console.log('[ADMIN API] ✅ Usuários encontrados:', data?.length || 0);
    console.log('[ADMIN API] Dados completos:', JSON.stringify(data, null, 2));

    return NextResponse.json({
      success: true,
      usuarios: data?.map((user) => ({
        id: user.id,
        email: user.email,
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
