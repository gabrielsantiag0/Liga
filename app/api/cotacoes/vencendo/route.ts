import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET() {
  try {
    console.log('[API/VENCENDO] Buscando cotações com vencimento próximo...');

    // Buscar cotações que vencem nos próximos 3 dias
    const dataLimite = new Date();
    dataLimite.setDate(dataLimite.getDate() + 3);

    const { data: cotacoes, error } = await supabase
      .from('cotacoes')
      .select('numero, valida_ate')
      .eq('arquivada', false)
      .lt('valida_ate', dataLimite.toISOString())
      .gt('valida_ate', new Date().toISOString())
      .order('valida_ate', { ascending: true });

    if (error) throw error;

    const cotacoesComDias = cotacoes.map(cot => {
      const hoje = new Date();
      const vencimento = new Date(cot.valida_ate);
      const diasRestantes = Math.ceil((vencimento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
      return {
        ...cot,
        dias_restantes: diasRestantes
      };
    });

    console.log(`[API/VENCENDO] ✅ ${cotacoesComDias.length} cotações vencendo encontradas`);

    return NextResponse.json({ success: true, cotacoes: cotacoesComDias });
  } catch (err) {
    console.error('[API/VENCENDO] Erro:', err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
