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

export async function toolCalculateQuote(input: QuoteInput) {
  try {
    const result = await calculateQuote(input);

    // Find applicable rules for this calculation
    const applicableRules = findApplicableRules(
      `${input.tipo} ${input.marca} ${input.modelo} ${input.uf}`
    );

    return {
      ...result,
      applicable_rules: applicableRules,
    };
  } catch (error) {
    return {
      status: 'erro',
      mensagem: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}

export function toolGetRule(ruleId: string) {
  return {
    rule_id: ruleId,
    description: getRule(ruleId),
  };
}

export function toolGetApplicableRules(context: string) {
  const rules = findApplicableRules(context);
  return {
    context,
    applicable_rules: rules.map(r => ({
      id: r,
      description: getRule(r),
    })),
  };
}

export function toolValidateInput(input: Partial<QuoteInput>) {
  const errors: string[] = [];

  if (!input.data) errors.push('Data é obrigatória');
  if (!input.base) errors.push('Base é obrigatória');
  if (!input.uf) errors.push('UF é obrigatório');
  if (!input.tipo) errors.push('Tipo de veículo é obrigatório');
  if (!input.marca) errors.push('Marca é obrigatória');
  if (!input.modelo) errors.push('Modelo é obrigatório');
  if (!input.ano_modelo) errors.push('Ano do modelo é obrigatório');
  if (!input.valor_fipe_centavos || input.valor_fipe_centavos <= 0) {
    errors.push('Valor FIPE deve ser maior que zero');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// Tool definitions for MCP
export const tools = [
  {
    name: 'calculate_quote',
    description: 'Calcula uma cotação de proteção veicular com as 26 regras de negócio',
    inputSchema: {
      type: 'object',
      properties: {
        data: { type: 'string', description: 'Data da cotação (AAAA-MM-DD)' },
        base: { type: 'string', description: 'Base (equipe de vendas)' },
        uf: { type: 'string', description: 'Estado de circulação (sigla)' },
        tipo: { type: 'string', enum: ['carro', 'moto', 'caminhao'] },
        marca: { type: 'string', description: 'Marca do veículo' },
        modelo: { type: 'string', description: 'Modelo do veículo' },
        ano_modelo: { type: 'number', description: 'Ano do modelo' },
        valor_fipe_centavos: { type: 'number', description: 'Valor FIPE em centavos' },
        plano: { type: 'string', description: 'Plano escolhido (opcional)' },
        cupom_pct: { type: 'number', description: 'Cupom de desconto em percentual (opcional)' },
      },
      required: ['data', 'base', 'uf', 'tipo', 'marca', 'modelo', 'ano_modelo', 'valor_fipe_centavos'],
    },
  },
  {
    name: 'get_rule',
    description: 'Retorna a descrição de uma regra específica',
    inputSchema: {
      type: 'object',
      properties: {
        rule_id: { type: 'string', description: 'ID da regra (R1-R26)' },
      },
      required: ['rule_id'],
    },
  },
  {
    name: 'get_applicable_rules',
    description: 'Retorna as regras aplicáveis para um contexto',
    inputSchema: {
      type: 'object',
      properties: {
        context: { type: 'string', description: 'Contexto para buscar regras' },
      },
      required: ['context'],
    },
  },
  {
    name: 'validate_input',
    description: 'Valida os inputs para uma cotação',
    inputSchema: {
      type: 'object',
      properties: {
        data: { type: 'string' },
        base: { type: 'string' },
        uf: { type: 'string' },
        tipo: { type: 'string' },
        marca: { type: 'string' },
        modelo: { type: 'string' },
        ano_modelo: { type: 'number' },
        valor_fipe_centavos: { type: 'number' },
      },
    },
  },
];
