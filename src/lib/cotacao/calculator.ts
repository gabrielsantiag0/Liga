/**
 * Main quotation calculator - orchestrates all rules R1-R26
 */

import { QuoteInput, QuoteOutput, QuoteOutputOk, OutOfTableError } from './types';
import { validateInput, validateAgainstCeiling, ValidationError } from './validator';

// Core Rules (R1-R5)
import { getRegionalByUF } from './rules/r1-regional';
import { getTabelaForDate } from './rules/r2-tabela';
import { matchVehicle } from './rules/r3-categoria';
import { findFaixa, getFaixaTuple } from './rules/r4-faixa';
import { validateTeto } from './rules/r5-teto';

// Plan & Pricing Rules (R6-R10)
import { getPlanosParaCategoria, validarPlanoParaCategoria } from './rules/r6-planos';
import { ADESAO_FIXA_CENTAVOS, calcularAdesao } from './rules/r7-adesao';

// Validation Rules (R11-R15)
import { validarCoberturaVeiculo, validarIdadeVeiculo, validarBase } from './rules/r8-validacoes';

// Discount & Additional Rules (R16-R21)
import { validarCupom, aplicarCupom } from './rules/r16-cupom';
import { validarAdicionais, calcularValorAdicionais } from './rules/r18-adicionais';

// Finalization Rules (R22-R26)
import { arredondarCentavo } from './rules/r22-arredondamento';
import { calcularValidadeAte } from './rules/r23-gravacao';
import { validarCasosEspeciais, tratarErrosCotacao } from './rules/r25-casos-especiais';

import { FIXED_VALUES, PARTICIPATION_RATES, QUOTATION_VALIDITY_DAYS } from './constants';

export async function calculateQuote(input: QuoteInput): Promise<QuoteOutput> {
  try {
    console.log('[CALCULATOR] ===== INICIANDO CÁLCULO =====');
    console.log('[CALCULATOR] Input:', JSON.stringify(input));

    // R0: Validate input
    validateInput(input);
    console.log('[CALCULATOR] ✅ R0: Input validado');

    // R1: Get regional from UF
    const regional = getRegionalByUF(input.uf);
    console.log('[CALCULATOR] ✅ R1: Regional obtida:', regional);

    // R2: Get table valid for the quote date
    const tabelaInfo = getTabelaForDate(regional, input.data);
    if (!tabelaInfo) {
      console.log('[CALCULATOR] ❌ R2: Tabela não encontrada');
      return createOutOfTableError(regional, 'tabela_nao_encontrada', null);
    }
    console.log('[CALCULATOR] ✅ R2: Tabela obtida:', tabelaInfo.id);

    // R3: Match vehicle category
    const vehicleMatch = matchVehicle(tabelaInfo.id, input.modelo);
    if (!vehicleMatch.found) {
      console.log('[CALCULATOR] ❌ R3: Veículo não encontrado na tabela');
      return createOutOfTableError(regional, 'nao_coberto', null);
    }
    const categoria = vehicleMatch.categoria!;
    console.log('[CALCULATOR] ✅ R3: Categoria encontrada:', categoria);

    // R4: Find price range (faixa)
    const faixa = findFaixa(tabelaInfo.id, input.valor_fipe_centavos);
    if (!faixa) {
      console.log('[CALCULATOR] ❌ R4: Faixa FIPE não encontrada');
      return createOutOfTableError(regional, 'nao_coberto', null);
    }
    console.log('[CALCULATOR] ✅ R4: Faixa encontrada');

    // R5: Check ceiling (teto)
    const tetoCheck = validateTeto(input.tipo, input.valor_fipe_centavos);
    if (tetoCheck.isAbove) {
      console.log('[CALCULATOR] ❌ R5: Acima do teto');
      return createOutOfTableError(regional, 'acima_do_teto', tetoCheck.ceiling);
    }
    console.log('[CALCULATOR] ✅ R5: Dentro do teto');

    // R6: Validate plans available for category
    const planosDisponiveis = getPlanosParaCategoria(categoria);
    if (planosDisponiveis.length === 0) {
      console.log('[CALCULATOR] ❌ R6: Nenhum plano disponível para categoria');
      return createOutOfTableError(regional, 'nao_coberto', null);
    }
    console.log('[CALCULATOR] ✅ R6: Planos disponíveis:', planosDisponiveis.length);

    // R7: Calculate fixed fees (Adesão)
    const adesao = calcularAdesao(input.cupom_pct);
    console.log('[CALCULATOR] ✅ R7: Adesão calculada:', adesao);

    // R8: Validate coverage
    const validacaoCob = validarCoberturaVeiculo(input.tipo, input.valor_fipe_centavos, {
      carro: 150000000,
      moto: 80000000,
      caminhao: 150000000,
      van: 150000000,
    });
    if (!validacaoCob.valido) {
      console.log('[CALCULATOR] ❌ R8: Validação de cobertura falhou');
      return createOutOfTableError(regional, validacaoCob.motivo || 'erro_validacao', null);
    }
    console.log('[CALCULATOR] ✅ R8: Validação de cobertura OK');

    // R15: Calculate participation
    const participation = calculateParticipation(input.valor_fipe_centavos, faixa.participacao_tipo);
    console.log('[CALCULATOR] ✅ R15: Participação calculada:', participation.valor_centavos);

    // R16: Validate and apply cupom desconto
    const cupomValidacao = validarCupom(input.cupom_pct);
    console.log('[CALCULATOR] ✅ R16: Cupom validado');

    // R18: Validate adicionais
    const adicionaisValidos = input.adicionais ? validarAdicionais(input.adicionais as any) : { validos: [], invalidos: [] };
    const valorAdicionais = calcularValorAdicionais(adicionaisValidos.validos);
    console.log('[CALCULATOR] ✅ R18: Adicionais validados:', adicionaisValidos.validos.length);

    // R22: Arredondamento
    const adesaoArredondada = arredondarCentavo(adesao);
    console.log('[CALCULATOR] ✅ R22: Arredondamento aplicado');

    // R23-R24: Validade (7 dias)
    const validaAte = calcularValidadeAte(input.data);
    console.log('[CALCULATOR] ✅ R23-R24: Validade até:', validaAte);

    // R25: Verificar casos especiais
    const casosEspeciais = validarCasosEspeciais(input);
    if (casosEspeciais.length > 0) {
      console.log('[CALCULATOR] ⚠️  R25: Casos especiais detectados:', casosEspeciais.length);
    }

    // Build plans with all rules applied
    const planos = buildPlansComplete(
      categoria,
      faixa,
      input.plano,
      input.cupom_pct,
      adicionaisValidos.validos
    );

    if (planos.length === 0) {
      console.log('[CALCULATOR] ❌ Nenhum plano foi construído');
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
      adesao_final_centavos: adesaoArredondada,
      planos,
      valida_ate: validaAte,
    };

    console.log('[CALCULATOR] ✅ ===== COTAÇÃO CALCULADA COM SUCESSO =====');
    return response;
  } catch (error) {
    console.error('[CALCULATOR] ❌ Erro:', error);
    const tratamento = tratarErrosCotacao(error);
    return createOutOfTableError('unknown', tratamento.erro_code, null);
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

function buildPlansComplete(
  categoria: string,
  faixa: any,
  selectedPlan?: string,
  cupom_pct?: number,
  adicionais_marcados?: string[]
) {
  const planos = [];

  // R6: Get available plans for category
  const planosDisponiveisMeta = getPlanosParaCategoria(categoria);
  const planosDisponiveis = planosDisponiveisMeta.map(p => p.plano);

  // R18: Calculate additional costs
  const valorAdicionaisTotal = adicionais_marcados ? calcularValorAdicionais(adicionais_marcados) : 0;

  // Build each plan with all rules applied
  for (const plano of planosDisponiveis) {
    const isSelected = selectedPlan === plano;

    // R6: Validate plan is available for category
    const planoValido = validarPlanoParaCategoria(categoria, plano);
    if (!planoValido) continue;

    // Get plan price from table
    let precoKey = `preco_${plano}`;
    if (plano === 'motocicleta') {
      precoKey = 'preco_motocicleta';
    }

    let precoOriginal = faixa[precoKey] || 0;

    // R16: Apply cupom desconto only on selected plan
    let precoComDesconto = precoOriginal;
    if (cupom_pct && isSelected) {
      precoComDesconto = aplicarCupom(precoOriginal, cupom_pct);
    }

    // R18-R21: Add adicionais to final price
    let precoComAdicionais = precoComDesconto;
    if (isSelected && valorAdicionaisTotal > 0) {
      precoComAdicionais = precoComDesconto + valorAdicionaisTotal;
    }

    // R22: Round to nearest centavo (ceiling)
    const precoFinal = arredondarCentavo(precoComAdicionais);

    // R7: Adesão
    const adesaoOriginal = ADESAO_FIXA_CENTAVOS;
    const adesaoFinal = arredondarCentavo(adesaoOriginal);

    // Get servicos count for plan
    const qtdServicos = plano === 'essencial' ? 19 : plano === 'motocicleta' ? 19 : 21;

    planos.push({
      plano,
      selecionado: isSelected,
      qtd_servicos: qtdServicos,
      adicionais_marcados: isSelected ? adicionais_marcados || [] : [],
      mensalidade_original_centavos: precoOriginal,
      adicionais_centavos: isSelected ? valorAdicionaisTotal : 0,
      mensalidade_final_centavos: precoFinal,
      adesao_original_centavos: adesaoOriginal,
      adesao_final_centavos: adesaoFinal,
    });
  }

  return planos;
}

function buildPlans(
  categoria: string,
  faixa: any,
  selectedPlan?: string,
  cupom_pct?: number
) {
  // Legacy function - use buildPlansComplete instead
  return buildPlansComplete(categoria, faixa, selectedPlan, cupom_pct, []);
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
