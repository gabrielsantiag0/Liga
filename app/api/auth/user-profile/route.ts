import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

function decodeJWT(token: string) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const decoded = JSON.parse(
      Buffer.from(parts[1], 'base64').toString('utf-8')
    );
    return decoded;
  } catch (e) {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    // Get JWT from Authorization header
    const authHeader = request.headers.get('Authorization');
    console.log('[AUTH/PROFILE] Auth header:', authHeader ? 'present' : 'missing');

    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    const token = authHeader.slice(7);

    // Verify JWT and extract email
    const decoded = decodeJWT(token) as any;
    if (!decoded?.email) {
      console.log('[AUTH/PROFILE] Invalid JWT');
      return NextResponse.json({ success: false }, { status: 401 });
    }

    const userEmail = decoded.email;
    console.log('[AUTH/PROFILE] Email from JWT:', userEmail);

    // Use service role to fetch user profile
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data: userData, error } = await supabaseAdmin
      .from('usuarios')
      .select('nome, perfil, empresa_id')
      .eq('email', userEmail)
      .maybeSingle();

    if (error) {
      console.error('[AUTH/PROFILE] Erro DB:', error);
    }

    console.log('[AUTH/PROFILE] Encontrado:', userData);
    return NextResponse.json({
      success: true,
      nome: userData?.nome || userEmail?.split('@')[0],
      perfil: userData?.perfil || 'vendedor',
      empresa_id: userData?.empresa_id || 'liga-padrao'
    });
  } catch (err) {
    console.error('[AUTH/PROFILE] Erro:', err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
