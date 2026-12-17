import { calculateQuote } from '@/lib/cotacao/calculator';
import { QuoteInput } from '@/lib/cotacao/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    console.log('[API/CALCULATE] ===== INICIANDO =====');
    console.log('[API/CALCULATE] Recebido:', JSON.stringify(body));

    // Valor FIPE pode vir em centavos ou em reais
    let valorFipeCentavos = body.valor_fipe_centavos;
    if (!valorFipeCentavos && body.valorFipe) {
      valorFipeCentavos = Math.round(parseFloat(body.valorFipe) * 100);
    }

    console.log('[API/CALCULATE] Valor FIPE (centavos):', valorFipeCentavos);
    console.log('[API/CALCULATE] Marca:', body.marca);
    console.log('[API/CALCULATE] Modelo:', body.modelo);
    console.log('[API/CALCULATE] Ano Modelo:', body.ano_modelo);

    const input: QuoteInput = {
      uf: body.uf,
      base: body.base || 'default',
      data: body.data || new Date().toISOString().split('T')[0],
      marca: body.marca,
      modelo: body.modelo,
      ano_modelo: body.ano_modelo ? parseInt(body.ano_modelo) : new Date().getFullYear(),
      tipo: body.tipo || 'carro',
      valor_fipe_centavos: valorFipeCentavos,
      plano: body.plano,
      cupom_pct: body.cupom_pct || 0,
    };

    console.log('[API/CALCULATE] Input completo:', JSON.stringify(input));

    const result = await calculateQuote(input);

    console.log('[API/CALCULATE] ✅ Resultado:', JSON.stringify(result));

    return Response.json(result);
  } catch (error) {
    console.error('[API/CALCULATE] ❌ Erro:', error);
    if (error instanceof Error) {
      console.error('[API/CALCULATE] Stack:', error.stack);
    }
    return Response.json(
      { error: 'Erro ao calcular cotação' },
      { status: 500 }
    );
  }
}
