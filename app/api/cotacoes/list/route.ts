import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json(
        { success: false, cotacoes: [], error: 'Token de autenticação ausente' },
        { status: 401 }
      );
    }

    // A anon key valida a assinatura do token: é o que prova quem é o usuário.
    const supabaseAuth = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    const { data: { user } } = await supabaseAuth.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, cotacoes: [], error: 'Sessão inválida ou expirada' },
        { status: 401 }
      );
    }

    // A tabela usuarios não é legível sob RLS, então o perfil precisa de service
    // role. Sem isso um perfil não resolvido rebaixaria um admin a vendedor.
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data: userData, error: perfilError } = await supabaseAdmin
      .from('usuarios')
      .select('perfil')
      .eq('id', user.id)
      .maybeSingle();

    if (perfilError) {
      console.error('[API/COTACOES/LIST] Erro ao resolver perfil:', perfilError);
      return NextResponse.json(
        { success: false, cotacoes: [], error: `Falha ao resolver o perfil: ${perfilError.message}` },
        { status: 500 }
      );
    }

    if (!userData) {
      return NextResponse.json(
        { success: false, cotacoes: [], error: 'Usuário autenticado não tem cadastro na tabela usuarios' },
        { status: 403 }
      );
    }

    let query = supabaseAdmin.from('cotacoes').select('*');

    if (userData.perfil === 'vendedor') {
      query = query.eq('user_id', user.id);
    }

    const { data: cotacoes, error } = await query.order('data_calculo', { ascending: false });

    if (error) {
      console.error('[API/COTACOES/LIST] Erro ao buscar:', error);
      return NextResponse.json(
        { success: false, cotacoes: [], error: error.message },
        { status: 500 }
      );
    }

    console.log(
      `[API/COTACOES/LIST] ✅ ${cotacoes?.length || 0} cotações para ${user.email} (${userData.perfil})`
    );
    return NextResponse.json({ success: true, cotacoes: cotacoes || [] });
  } catch (err) {
    console.error('[API/COTACOES/LIST] Erro:', err);
    const msg = err instanceof Error ? err.message : 'Erro inesperado no servidor';
    return NextResponse.json({ success: false, cotacoes: [], error: msg }, { status: 500 });
  }
}
