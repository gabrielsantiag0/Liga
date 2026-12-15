/**
 * Business logic constants for quotation system
 */

// Roof values (tetos) for each vehicle type
export const VEHICLE_CEILING = {
  carro: 15000000, // R$ 150.000,00
  moto: 8000000, // R$ 80.000,00
  caminhao: 0, // Sem teto, mas não cota de qualquer forma
} as const;

// Fixed values
export const FIXED_VALUES = {
  adesao: 24999, // R$ 249,99 (R$ em centavos)
  participacao_fixa_low_range: 150000, // R$ 1.500,00
} as const;

// Participation rates (in basis points)
export const PARTICIPATION_RATES = {
  low_range: 100, // 1% (fixa)
  high_range: 700, // 7% (da FIPE)
  threshold: 500000, // Threshold between low and high
} as const;

// Discount rates available (in percentage)
export const DISCOUNT_RATES = [5, 10, 15] as const;

// Validity period
export const QUOTATION_VALIDITY_DAYS = 7;

// Rounding rules
export const ROUNDING = {
  half_centavo_round_up: true, // 0.5 centavos arredonda pra cima
} as const;

// Error codes
export const ERROR_CODES = {
  ACIMA_DO_TETO: 'acima_do_teto',
  NAO_COBERTO: 'nao_coberto',
  ANO_NAO_COBERTO: 'ano_nao_coberto',
  VEICULO_NAO_ENCONTRADO: 'veiculo_nao_encontrado',
  TABELA_NAO_ENCONTRADA: 'tabela_nao_encontrada',
  BASE_NAO_ATENDE_REGIONAL: 'base_nao_atende_regional',
} as const;

// Plan types by vehicle
export const PLANS_BY_VEHICLE_TYPE = {
  carro: ['essencial', 'principal'],
  importado: ['principal'],
  caminhonete_especial: ['principal'],
  van: ['principal'],
  moto: ['motocicleta'],
  caminhao: [], // Caminhão não cota
} as const;

// Adicional conflicts (e.g., some adicionais can't be used together)
export const ADICIONAL_CONFLICTS: Record<string, string[]> = {};
