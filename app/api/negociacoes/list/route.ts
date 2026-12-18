import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Token de autenticação ausente' }, { status: 401 });
    }

    const token = authHeader.slice(7);

    // A anon key valida a assinatura do token. Decodificar o payload sem
    // verificar permitiria forjar qualquer identidade.
    const supabaseAuth = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    const { data: { user } } = await supabaseAuth.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Sessão inválida ou expirada' }, { status: 401 });
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data: userData, error: perfilError } = await supabaseAdmin
      .from('usuarios')
      .select('id, perfil')
      .eq('id', user.id)
      .maybeSingle();

    if (perfilError) {
      console.error('[NEGOCIACOES/LIST] Erro ao resolver perfil:', perfilError);
      return NextResponse.json(
        { success: false, error: `Falha ao resolver o perfil: ${perfilError.message}` },
        { status: 500 }
      );
    }

    if (!userData) {
      return NextResponse.json(
        { success: false, error: 'Usuário autenticado não tem cadastro na tabela usuarios' },
        { status: 403 }
      );
    }

    let query = supabaseAdmin
      .from('negociacoes')
      .select('*')
      .order('data_criacao', { ascending: false });

    if (userData.perfil === 'vendedor') {
      query = query.eq('vendedor_id', userData.id);
    }

    const { data: negociacoes, error } = await query;

    if (error) {
      console.error('[NEGOCIACOES/LIST] Erro:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    console.log(
      `[NEGOCIACOES/LIST] ✅ ${negociacoes?.length || 0} para ${user.email} (${userData.perfil})`
    );
    return NextResponse.json({
      success: true,
      negociacoes,
      count: negociacoes?.length || 0,
    });
  } catch (err) {
    console.error('[NEGOCIACOES/LIST] Erro:', err);
    const msg = err instanceof Error ? err.message : 'Erro inesperado no servidor';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
