/**
 * R22: Arredondamento
 * Meio centavo para cima (ceiling)
 */

export function arredondarCentavo(valor_centavos: number): number {
  // Arredonda para o centavo mais próximo, sempre para cima
  return Math.ceil(valor_centavos);
}

export function validarArredondamento(valor_original: number, valor_arredondado: number): boolean {
  // O valor arredondado deve ser sempre >= ao original
  return valor_arredondado >= valor_original;
}

export function arredondarMensalidade(mensalidade_centavos: number): number {
  // Garantir que seja inteiro (centavos)
  return Math.ceil(mensalidade_centavos);
}
