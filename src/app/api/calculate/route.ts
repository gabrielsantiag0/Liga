import { NextRequest, NextResponse } from 'next/server';
import { toolCalculateQuote, toolValidateInput } from '@/lib/tools';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validar input
    const validation = toolValidateInput(body);
    if (!validation.valid) {
      return NextResponse.json(
        {
          status: 'erro',
          errors: validation.errors,
          mensagem: 'Entrada inválida',
        },
        { status: 400 }
      );
    }

    // Calcular cotação
    const result = await toolCalculateQuote(body);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Erro ao calcular cotação:', error);
    return NextResponse.json(
      {
        status: 'erro',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
