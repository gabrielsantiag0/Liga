/**
 * Core types for the quotation system
 * All monetary values are in centavos (integers)
 */

export type VehicleType = 'carro' | 'moto' | 'caminhao';
export type QuotationStatus = 'ok' | 'fora_da_tabela';
export type FunnelStage = 'novo_lead' | 'cotacao' | 'em_negociacao' | 'venda' | 'perdida';
export type UserProfile = 'vendedor' | 'admin' | 'gerente';
export type ParticipationType = 'fixa' | 'percentual';

/**
 * Input for quotation calculation
 */
export interface QuoteInput {
  data: string; // YYYY-MM-DD
  base: string; // ID da base
  uf: string; // Estado (ex: SP, RJ)
  tipo: VehicleType;
  marca: string;
  modelo: string;
  ano_modelo: number;
  valor_fipe_centavos: number; // R$ em centavos (ex: 7782900 = R$ 77.829,00)
  plano?: string; // ID do plano (opcional, pode deixar empty)
  cupom_pct?: number; // 5, 10, ou 15
  adicionais?: Record<string, string[]>; // { "essencial": ["vidros_75", ...] }
}

/**
 * Participation details
 */
export interface Participation {
  tipo: ParticipationType;
  bps?: number; // Basis points (700 = 7%)
  valor_centavos: number;
}

/**
 * Plan details in a quote
 */
export interface QuotePlan {
  plano: string;
  selecionado: boolean;
  qtd_servicos: number;
  adicionais_marcados: string[];
  mensalidade_original_centavos: number;
  adicionais_centavos: number;
  mensalidade_final_centavos: number;
  adesao_original_centavos: number;
  adesao_final_centavos: number;
}

/**
 * Error details when vehicle is out of table
 */
export interface OutOfTableError {
  status: 'fora_da_tabela';
  regional: string;
  tabela: string;
  categoria: null;
  motivo: 'acima_do_teto' | 'nao_coberto' | 'ano_nao_coberto';
  teto_centavos?: number;
  cobre_desde?: string;
}

/**
 * Successful quotation output
 */
export interface QuoteOutputOk {
  status: 'ok';
  regional: string;
  tabela: string;
  categoria: string;
  faixa: [number, number]; // [min, max] in centavos
  participacao: Participation;
  cobra_rastreador: boolean;
  adesao_final_centavos: number;
  planos: QuotePlan[];
  valida_ate: string; // YYYY-MM-DD
}

/**
 * Complete quotation output
 */
export type QuoteOutput = QuoteOutputOk | OutOfTableError;

/**
 * Stored quotation (immutable record)
 */
export interface QuotationRecord {
  id: string; // UUID
  numero: number; // Sequential number for display
  data_calculo: string; // ISO timestamp
  entrada: QuoteInput;
  resultado: QuoteOutput;
  valida_ate: string; // YYYY-MM-DD
}

/**
 * Negotiation in the funnel
 */
export interface Negotiation {
  id: string; // UUID
  numero: number;
  data_criacao: string;
  cliente_nome: string;
  cliente_celular: string;
  cliente_email: string;
  veiculo_marca: string;
  veiculo_modelo: string;
  veiculo_placa?: string;
  veiculo_uf: string;
  cotacao_id?: string; // Links to quotation
  etapa: FunnelStage;
  vendedor_id: string; // User ID
}

/**
 * Regional definition
 */
export interface Regional {
  id: string;
  nome: string;
  ufs: string[];
}

/**
 * Price table for a region
 */
export interface TabeProco {
  id: string;
  regional_id: string;
  vigente_desde: string;
  vigente_ate?: string;
  meta: Record<string, Record<string, number>>; // Complex nested pricing
}

/**
 * Plan definition
 */
export interface Plan {
  id: string;
  nome: string;
  descricao: string;
  tipo_veiculo: VehicleType;
  ordem: number;
  regionais: string[];
  composicao: Record<string, any>; // Regional-specific composition
}

/**
 * User in system
 */
export interface User {
  id: string;
  email: string;
  nome: string;
  perfil: UserProfile;
  empresa_id: string;
  ativo: boolean;
}

/**
 * FIPE API Response
 */
export interface FipeResponse {
  marca: string;
  modelo: string;
  ano: string;
  valor: string; // "R$ 77.829,00"
}

/**
 * Error response
 */
export interface ErrorResponse {
  error: true;
  message: string;
  code: string;
}
