import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    console.log('[API/AUTH] Login attempt:', email);
    console.log('[API/AUTH] Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
    console.log('[API/AUTH] Service Role Key configured:', !!process.env.SUPABASE_SERVICE_ROLE_KEY);

    // Create server-side Supabase client (service role)
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY || '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    console.log('[API/AUTH] Supabase client created');

    // Authenticate user
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    console.log('[API/AUTH] Response:', { data: !!data, error: error?.message });

    if (error) {
      console.error('[API/AUTH] Error:', error.message, error.status);
      // Mensagem genérica por questões de segurança (não revela se usuário existe ou não)
      return NextResponse.json(
        { error: 'Email ou senha incorretos' },
        { status: 401 }
      );
    }

    console.log('[API/AUTH] Success:', email);

    return NextResponse.json(
      {
        success: true,
        user: data.user,
        session: data.session,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[API/AUTH] Exception:', error);
    return NextResponse.json(
      { error: String(error), type: 'exception' },
      { status: 500 }
    );
  }
}
