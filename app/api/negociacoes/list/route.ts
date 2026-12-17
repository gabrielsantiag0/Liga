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
    const authHeader = request.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'No auth' }, { status: 401 });
    }

    const token = authHeader.slice(7);
    const decoded = decodeJWT(token) as any;
    if (!decoded?.email) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Get user role
    const { data: userData, error: userError } = await supabaseAdmin
      .from('usuarios')
      .select('id, perfil')
      .eq('email', decoded.email)
      .maybeSingle();

    if (!userData) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    // Build query based on role
    let query = supabaseAdmin
      .from('negociacoes')
      .select('*')
      .order('data_criacao', { ascending: false });

    // Filter by role
    if (userData.perfil === 'vendedor') {
      query = query.eq('vendedor_id', userData.id);
      console.log('[NEGOCIACOES/LIST] Vendedor filter:', userData.id);
    } else {
      console.log('[NEGOCIACOES/LIST] Admin/Gerente - sem filtro');
    }

    const { data: negociacoes, error } = await query;

    if (error) {
      console.error('[NEGOCIACOES/LIST] Erro:', error);
      return NextResponse.json({ 
        success: false, 
        error: error.message,
        details: error
      }, { status: 500 });
    }

    console.log('[NEGOCIACOES/LIST] ✅ Encontradas:', negociacoes?.length);
    return NextResponse.json({ 
      success: true, 
      negociacoes,
      count: negociacoes?.length || 0
    });
  } catch (err) {
    console.error('[NEGOCIACOES/LIST] Erro:', err);
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
