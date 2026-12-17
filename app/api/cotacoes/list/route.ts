import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('[API/COTACOES/LIST] Buscando cotações...');

    // Obter token do header
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');

    if (!token) {
      console.error('[API/COTACOES/LIST] Token não encontrado');
      return NextResponse.json(
        { success: false, cotacoes: [], error: 'Token de autenticação ausente' },
        { status: 401 }
      );
    }

    // Usar anon key com token para respeitar RLS
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    // Obter usuário da sessão
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      console.error('[API/COTACOES/LIST] Usuário não autenticado');
      return NextResponse.json(
        { success: false, cotacoes: [], error: 'Sessão inválida ou expirada' },
        { status: 401 }
      );
    }

    // Obter role do usuário
    const { data: userData } = await supabase
      .from('usuarios')
      .select('perfil')
      .eq('id', user.id)
      .single();

    const userRole = userData?.perfil || 'vendedor';

    // Buscar cotações: admin/gerente veem tudo, vendedor vê só suas
    let query = supabase
      .from('cotacoes')
      .select('*');

    // Filtro por role
    if (userRole === 'vendedor') {
      query = query.eq('user_id', user.id);
    }

    const { data: cotacoes, error } = await query
      .order('data_calculo', { ascending: false });

    if (error) {
      console.error('[API/COTACOES/LIST] Erro ao buscar:', error);
      return NextResponse.json(
        { success: false, cotacoes: [], error: error.message },
        { status: 500 }
      );
    }

    console.log(`[API/COTACOES/LIST] ✅ ${cotacoes?.length || 0} cotações encontradas para ${user.id}`);
    return NextResponse.json({ success: true, cotacoes: cotacoes || [] });
  } catch (err) {
    console.error('[API/COTACOES/LIST] Erro:', err);
    const msg = err instanceof Error ? err.message : 'Erro inesperado no servidor';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
