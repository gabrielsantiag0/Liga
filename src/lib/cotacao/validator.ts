/**
 * Business rule validations
 */

import { QuoteInput } from './types';
import { VEHICLE_CEILING } from './constants';

export class ValidationError extends Error {
  constructor(
    public code: string,
    message: string
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function validateInput(input: QuoteInput): void {
  if (!input.uf || input.uf.length !== 2) {
    throw new ValidationError('invalid_uf', 'UF inválido');
  }

  if (!input.tipo || !['carro', 'moto', 'caminhao'].includes(input.tipo)) {
    throw new ValidationError('invalid_tipo', 'Tipo de veículo inválido');
  }

  if (!input.marca || !input.modelo) {
    throw new ValidationError('missing_veiculo', 'Marca e modelo obrigatórios');
  }

  if (!input.ano_modelo || input.ano_modelo < 1900 || input.ano_modelo > 2100) {
    throw new ValidationError('invalid_ano', 'Ano modelo inválido');
  }

  if (input.valor_fipe_centavos <= 0) {
    throw new ValidationError('invalid_fipe', 'Valor FIPE deve ser maior que 0');
  }

  if (input.cupom_pct && ![5, 10, 15].includes(input.cupom_pct)) {
    throw new ValidationError('invalid_cupom', 'Cupom deve ser 5, 10 ou 15%');
  }
}

export function validateAgainstCeiling(
  tipo: string,
  valor_fipe_centavos: number
): { isAboveCeiling: boolean; ceiling: number } {
  const ceiling = VEHICLE_CEILING[tipo as keyof typeof VEHICLE_CEILING] || 0;

  if (tipo === 'caminhao') {
    return { isAboveCeiling: true, ceiling: 0 };
  }

  return {
    isAboveCeiling: valor_fipe_centavos > ceiling,
    ceiling,
  };
}
