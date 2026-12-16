import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET() {
  try {
    console.log('[API/COTACOES/LIST] Buscando cotações com usuários...');

    // Raw query para JOIN com auth.users
    const { data, error } = await supabase.rpc('get_cotacoes_with_users');

    if (error) {
      console.error('[API/COTACOES/LIST] Erro RPC:', error);
      
      // Fallback: Buscar sem join
      const { data: cotacoes } = await supabase
        .from('cotacoes')
        .select('*')
        .order('data_calculo', { ascending: false });

      return NextResponse.json({ success: true, cotacoes: cotacoes || [] });
    }

    console.log(`[API/COTACOES/LIST] ✅ ${data?.length || 0} cotações encontradas`);
    return NextResponse.json({ success: true, cotacoes: data || [] });
  } catch (err) {
    console.error('[API/COTACOES/LIST] Erro:', err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
