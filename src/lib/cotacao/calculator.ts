/**
 * Main quotation calculator - orchestrates all rules R1-R26
 */

import { QuoteInput, QuoteOutput, QuoteOutputOk, OutOfTableError } from './types';
import { validateInput, validateAgainstCeiling, ValidationError } from './validator';
import { getRegionalByUF } from './rules/r1-regional';
import { getTabelaForDate } from './rules/r2-tabela';
import { matchVehicle } from './rules/r3-categoria';
import { findFaixa, getFaixaTuple } from './rules/r4-faixa';
import { validateTeto } from './rules/r5-teto';
import { FIXED_VALUES, PARTICIPATION_RATES, QUOTATION_VALIDITY_DAYS } from './constants';

export async function calculateQuote(input: QuoteInput): Promise<QuoteOutput> {
  try {
    // Validate input (R0)
    validateInput(input);

    // R1: Get regional from UF
    const regional = getRegionalByUF(input.uf);

    // R2: Get table valid for the quote date
    const tabelaInfo = getTabelaForDate(regional, input.data);
    if (!tabelaInfo) {
      return createOutOfTableError(regional, 'tabela_nao_encontrada', null);
    }

    // R3: Match vehicle category
    const vehicleMatch = matchVehicle(tabelaInfo.id, input.modelo);
    if (!vehicleMatch.found) {
      return createOutOfTableError(regional, 'nao_coberto', null);
    }

    const categoria = vehicleMatch.categoria!;

    // R5: Check ceiling (teto)
    const tetoCheck = validateTeto(input.tipo, input.valor_fipe_centavos);
    if (tetoCheck.isAbove) {
      return createOutOfTableError(
        regional,
        tetoCheck.motivo || 'acima_do_teto',
        tetoCheck.ceiling
      );
    }

    // R4: Find price range (faixa)
    const faixa = findFaixa(tabelaInfo.id, input.valor_fipe_centavos);
    if (!faixa) {
      return createOutOfTableError(regional, 'nao_coberto', null);
    }

    // R6-R10: Calculate participation
    const participation = calculateParticipation(
      input.valor_fipe_centavos,
      faixa.participacao_tipo
    );

    // Calculate validity (R24)
    const validaAte = addDays(input.data, QUOTATION_VALIDITY_DAYS);

    // Build plans based on category
    const planos = buildPlans(categoria, faixa, input.plano, input.cupom_pct);

    if (planos.length === 0) {
      return createOutOfTableError(regional, 'nao_coberto', null);
    }

    // Build successful response
    const response: QuoteOutputOk = {
      status: 'ok',
      regional,
      tabela: tabelaInfo.id,
      categoria,
      faixa: getFaixaTuple(faixa),
      participacao: participation,
      cobra_rastreador: false,
      adesao_final_centavos: FIXED_VALUES.adesao,
      planos,
      valida_ate: validaAte,
    };

    return response;
  } catch (error) {
    if (error instanceof ValidationError) {
      return createOutOfTableError(
        'unknown',
        'erro_validacao',
        null
      );
    }
    throw error;
  }
}

function calculateParticipation(
  valor_fipe_centavos: number,
  tipo: 'fixa' | 'percentual'
) {
  if (tipo === 'fixa') {
    return {
      tipo: 'fixa' as const,
      valor_centavos: FIXED_VALUES.participacao_fixa_low_range,
    };
  }

  // Percentual: 7% da FIPE
  const valor = Math.round((valor_fipe_centavos * PARTICIPATION_RATES.high_range) / 10000);

  return {
    tipo: 'percentual' as const,
    bps: PARTICIPATION_RATES.high_range,
    valor_centavos: valor,
  };
}

function buildPlans(
  categoria: string,
  faixa: any,
  selectedPlan?: string,
  cupom_pct?: number
) {
  const planos = [];

  // Determine which plans are available for this category
  const planosDisponiveis: string[] = [];

  if (categoria === 'carro') {
    planosDisponiveis.push('essencial', 'principal');
  } else if (categoria === 'importado' || categoria === 'caminhonete_especial' || categoria === 'van') {
    planosDisponiveis.push('principal');
  } else if (categoria === 'moto') {
    planosDisponiveis.push('motocicleta');
  }

  // Build each plan
  for (const plano of planosDisponiveis) {
    const isSelected = selectedPlan === plano;

    let precoKey = `preco_${plano}`;
    if (plano === 'motocicleta') {
      precoKey = 'preco_motocicleta';
    }

    const precoOriginal = faixa[precoKey] || 0;

    // Apply discount (R16-R17)
    let precoFinal = precoOriginal;
    if (cupom_pct && isSelected) {
      const desconto = Math.round((precoOriginal * cupom_pct) / 100);
      precoFinal = precoOriginal - desconto;
    }

    // Round half-centavo up (R22)
    precoFinal = Math.ceil(precoFinal);

    planos.push({
      plano,
      selecionado: isSelected,
      qtd_servicos: 21, // Mock - would come from services
      adicionais_marcados: [],
      mensalidade_original_centavos: precoOriginal,
      adicionais_centavos: 0,
      mensalidade_final_centavos: precoFinal,
      adesao_original_centavos: FIXED_VALUES.adesao,
      adesao_final_centavos: FIXED_VALUES.adesao,
    });
  }

  return planos;
}

function createOutOfTableError(
  regional: string,
  motivo: string,
  teto: number | null
): OutOfTableError {
  return {
    status: 'fora_da_tabela',
    regional,
    tabela: `${regional}-2026-09-30`, // Mock
    categoria: null,
    motivo: motivo as any,
    teto_centavos: teto || undefined,
    cobre_desde: undefined,
  };
}

function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}
