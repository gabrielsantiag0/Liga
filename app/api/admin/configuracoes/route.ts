import { NextRequest, NextResponse } from 'next/server';

// Configurações padrão em memória
let configuracoesCache = {
  taxaParticipacao: 7,
  adesaoPadrao: 249.99,
  validadeCotacao: 7,
  taxaMinima: 5,
  taxaMaxima: 15,
  limiteValorFipe: 300000,
};

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      success: true,
      configuracoes: configuracoesCache,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: 'Erro ao carregar configurações' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const config = await request.json();

    // Validar dados
    if (!config.taxaParticipacao || !config.adesaoPadrao) {
      return NextResponse.json(
        { success: false, error: 'Dados inválidos' },
        { status: 400 }
      );
    }

    // Salvar em memória (temporário)
    configuracoesCache = config;

    console.log('[CONFIGURACOES] ✅ Salvas:', config);

    return NextResponse.json({
      success: true,
      configuracoes: configuracoesCache,
    });
  } catch (err: any) {
    console.error('[CONFIGURACOES] ❌ Erro:', err);
    return NextResponse.json(
      { success: false, error: 'Erro ao salvar configurações' },
      { status: 500 }
    );
  }
}
