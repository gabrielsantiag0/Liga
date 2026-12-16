/**
 * R11-R15: Validações de Cobertura
 * Verifica se o veículo pode ser coberto
 */

export interface ValidationResult {
  valido: boolean;
  motivo?: string;
}

export function validarCoberturaVeiculo(
  tipo: string,
  valor_centavos: number,
  tetos: Record<string, number>
): ValidationResult {
  // Validar tipo
  if (!['carro', 'moto', 'caminhao', 'van'].includes(tipo)) {
    return { valido: false, motivo: 'tipo_veiculo_invalido' };
  }

  // Validar valor
  if (valor_centavos <= 0) {
    return { valido: false, motivo: 'valor_invalido' };
  }

  // Validar teto por tipo
  const teto = tetos[tipo];
  if (valor_centavos > teto) {
    return { valido: false, motivo: 'acima_do_teto' };
  }

  return { valido: true };
}

export function validarIdadeVeiculo(ano_modelo: number, ano_calculo: number): ValidationResult {
  const idade = ano_calculo - ano_modelo;
  
  // Cobertura padrão: até 25 anos
  if (idade > 25) {
    return { valido: false, motivo: 'veiculo_muito_velho' };
  }

  if (idade < 0) {
    return { valido: false, motivo: 'ano_modelo_futuro' };
  }

  return { valido: true };
}

export function validarBase(base: string, regionais: string[]): ValidationResult {
  if (!regionais.includes(base)) {
    return { valido: false, motivo: 'base_nao_atende_regional' };
  }
  return { valido: true };
}
