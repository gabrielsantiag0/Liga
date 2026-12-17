import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth/middleware';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

interface SaveCotacaoRequest {
  marca: string;
  modelo: string;
  ano_modelo: number;
  uf: string;
  valor_fipe_centavos: number;
  resultado: any;
  valida_ate: string;
  user_id: string;
  plano_selecionado?: string;
  cliente_email?: string;
  cliente_celular?: string;
}

export async function POST(request: NextRequest) {
  try {
    // Verificar autenticação (vendedor ou admin)
    const { user, error: authError } = await verifyAuth(request);
    if (authError || !user || !['vendedor', 'admin'].includes(user.role)) {
      return NextResponse.json(
        { success: false, error: 'Acesso negado' },
        { status: 403 }
      );
    }

    const body: SaveCotacaoRequest = await request.json();

    console.log('[API/COTACOES] Salvando cotação:', {
      marca: body.marca,
      modelo: body.modelo,
      usuario: body.user_id
    });

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    // Salvar na tabela cotacoes
    const { data, error: dbError } = await supabase
      .from('cotacoes')
      .insert([
        {
          user_id: body.user_id,
          entrada: {
            marca: body.marca,
            modelo: body.modelo,
            ano_modelo: body.ano_modelo,
            uf: body.uf,
            valor_fipe_centavos: body.valor_fipe_centavos,
            plano_selecionado: body.plano_selecionado,
          },
          resultado: {
            ...body.resultado,
            plano_selecionado: body.plano_selecionado,
          },
          valida_ate: body.valida_ate || body.resultado?.valida_ate || new Date().toISOString(),
          data_calculo: new Date().toISOString(),
        },
      ])
      .select('id, numero, data_calculo, valida_ate');

    if (dbError) {
      console.error('[API/COTACOES] ❌ Erro ao salvar:', dbError);
      return Response.json({ error: dbError.message }, { status: 500 });
    }

    const cotacaoId = data?.[0]?.id;
    console.log('[API/COTACOES] ✅ Cotação salva! ID:', cotacaoId);

    // Criar negociação automaticamente
    const { error: negError } = await supabase
      .from('negociacoes')
      .insert([
        {
          cotacao_id: cotacaoId,
          vendedor_id: body.user_id,
          cliente_nome: 'Cliente',
          cliente_email: body.cliente_email || 'nao-informado@example.com',
          cliente_celular: body.cliente_celular || '',
          veiculo_marca: body.marca,
          veiculo_modelo: body.modelo,
          veiculo_uf: body.uf,
          etapa: 'novo_lead',
        },
      ]);

    if (negError) {
      console.error('[API/COTACOES] ⚠️ Erro ao criar negociação:', negError);
      // Não retorna erro pois a cotação foi salva
    }

    return Response.json({
      success: true,
      cotacao: data?.[0],
      message: 'Cotação salva com sucesso!',
    });
  } catch (err: any) {
    console.error('[API/COTACOES] ❌ Erro:', err.message);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
