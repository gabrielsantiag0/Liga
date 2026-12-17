import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Use anon key to get user
    const supabaseAnon = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { data: { user } } = await supabaseAnon.auth.getUser();
    if (!user) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    // Use service role to fetch user profile
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data: userData, error } = await supabaseAdmin
      .from('usuarios')
      .select('nome, perfil')
      .eq('email', user.email)
      .maybeSingle();

    if (error) {
      console.error('[AUTH/PROFILE] Erro:', error);
    }

    console.log('[AUTH/PROFILE] Encontrado:', userData);
    return NextResponse.json({ 
      success: true, 
      nome: userData?.nome || user.email?.split('@')[0],
      perfil: userData?.perfil || 'vendedor'
    });
  } catch (err) {
    console.error('[AUTH/PROFILE] Erro:', err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
