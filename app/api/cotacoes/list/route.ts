import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('[API/COTACOES/LIST] Buscando cotações...');

    // Obter token do header
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');

    if (!token) {
      console.error('[API/COTACOES/LIST] Token não encontrado');
      return NextResponse.json({ success: false, cotacoes: [] }, { status: 401 });
    }

    // Usar anon key com token para respeitar RLS
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    // Obter usuário da sessão
    const { data: { user } } = await supabase.auth.getUser(token);

    if (!user) {
      console.error('[API/COTACOES/LIST] Usuário não autenticado');
      return NextResponse.json({ success: false, cotacoes: [] }, { status: 401 });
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
      .select(`
        *,
        negociacoes!left(*)
      `);

    // Filtro por role
    if (userRole === 'vendedor') {
      query = query.eq('usuario_id', user.id);
    }

    const { data: cotacoes, error } = await query
      .order('data_calculo', { ascending: false });

    if (error) {
      console.error('[API/COTACOES/LIST] Erro ao buscar:', error);
      return NextResponse.json({ success: false, cotacoes: [] }, { status: 500 });
    }

    console.log(`[API/COTACOES/LIST] ✅ ${cotacoes?.length || 0} cotações encontradas para ${user.id}`);
    return NextResponse.json({ success: true, cotacoes: cotacoes || [] });
  } catch (err) {
    console.error('[API/COTACOES/LIST] Erro:', err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
