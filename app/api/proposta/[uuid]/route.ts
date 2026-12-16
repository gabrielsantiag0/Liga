import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ uuid: string }> }
) {
  try {
    const { uuid } = await params;
    console.log('[PROPOSAL API] Buscando:', uuid);

    // Tenta primeiro como UUID
    let { data, error } = await supabase
      .from('cotacoes')
      .select('*')
      .eq('id', uuid)
      .single();

    // Se não encontrar, tenta como ID numérico (numero campo)
    if (!data || error) {
      const { data: dataById, error: errorById } = await supabase
        .from('cotacoes')
        .select('*')
        .eq('numero', parseInt(uuid))
        .single();

      data = dataById;
      error = errorById;
    }

    if (error || !data) {
      console.log('[PROPOSAL API] ❌ Não encontrada');
      return NextResponse.json(
        { success: false, error: 'Proposta não encontrada' },
        { status: 404 }
      );
    }

    console.log('[PROPOSAL API] ✅ Encontrada');

    // Obter o plano selecionado (pode estar em entrada.plano_selecionado ou resultado.plano_selecionado)
    const plano_selecionado = data.entrada?.plano_selecionado || data.resultado?.plano_selecionado || data.plano_selecionado;
    console.log('[PROPOSAL API] Plano selecionado:', plano_selecionado);

    // Garantir que o array de planos tenha o campo selecionado marcado corretamente
    const resultado_atualizado = data.resultado ? {
      ...data.resultado,
      planos: (data.resultado.planos || []).map((plano: any) => ({
        ...plano,
        selecionado: plano.plano === plano_selecionado,
      })),
    } : data.resultado;

    // Retornar com campos expandidos de entrada
    return NextResponse.json({
      success: true,
      proposta: {
        ...data,
        resultado: resultado_atualizado,
        marca: data.entrada?.marca || data.marca,
        modelo: data.entrada?.modelo || data.modelo,
        ano_modelo: data.entrada?.ano_modelo || data.ano_modelo,
        uf: data.entrada?.uf || data.uf,
        valor_fipe_centavos: data.entrada?.valor_fipe_centavos || data.valor_fipe_centavos,
        plano_selecionado,
      },
    });
  } catch (err: any) {
    console.error('[PROPOSAL API] ❌ Erro:', err);
    return NextResponse.json(
      { success: false, error: 'Erro ao buscar proposta' },
      { status: 500 }
    );
  }
}
