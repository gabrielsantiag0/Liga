/**
 * R9-R10: Adesão Fixa
 * Adesão padrão R$ 249,99 (24999 centavos)
 */

export const ADESAO_FIXA_CENTAVOS = 24999; // R$ 249,99

export function calcularAdesao(cupom_pct?: number): number {
  // Adesão não sofre desconto no Brasil (regra comercial)
  return ADESAO_FIXA_CENTAVOS;
}

export function validarAdesao(valor: number): boolean {
  return valor === ADESAO_FIXA_CENTAVOS;
}
