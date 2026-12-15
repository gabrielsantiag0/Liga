import { SupabaseClient } from '@supabase/supabase-js';
import { calculateQuote } from '../cotacao/calculator';
import { findApplicableRules, getRule } from '../rag/indexer';

export interface QuoteInput {
  data: string;
  base: string;
  uf: string;
  tipo: 'carro' | 'moto' | 'caminhao';
  marca: string;
  modelo: string;
  ano_modelo: number;
  valor_fipe_centavos: number;
  plano?: string;
  cupom_pct?: number;
  adicionais?: Record<string, string[]>;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

let supabaseClient: SupabaseClient | null = null;

export function setSupabaseClient(client: SupabaseClient): void {
  supabaseClient = client;
}

export async function toolCalculateQuote(input: QuoteInput) {
  try {
    const result = await calculateQuote(input);

    const applicableRules = await findApplicableRules(
      `${input.tipo} ${input.marca} ${input.modelo} ${input.uf}`,
      supabaseClient || undefined
    );

    return {
      ...result,
      applicable_rules: applicableRules,
    };
  } catch (error) {
    return {
      status: 'erro',
      mensagem: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export function toolGetRule(ruleId: string) {
  return {
    rule_id: ruleId,
    description: getRule(ruleId),
  };
}

export async function toolGetApplicableRules(context: string) {
  const rules = await findApplicableRules(
    context,
    supabaseClient || undefined
  );
  return {
    context,
    applicable_rules: (rules || []).map((r: string) => ({
      id: r,
      description: getRule(r),
    })),
  };
}

export function toolValidateInput(input: Partial<QuoteInput>): ValidationResult {
  const errors: string[] = [];

  if (!input.data) errors.push('Data is required');
  if (!input.base) errors.push('Base is required');
  if (!input.uf) errors.push('UF is required');
  if (!input.tipo) errors.push('Vehicle type is required');
  if (!input.marca) errors.push('Brand is required');
  if (!input.modelo) errors.push('Model is required');
  if (!input.ano_modelo) errors.push('Model year is required');
  if (!input.valor_fipe_centavos || input.valor_fipe_centavos <= 0) {
    errors.push('FIPE value must be greater than zero');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
