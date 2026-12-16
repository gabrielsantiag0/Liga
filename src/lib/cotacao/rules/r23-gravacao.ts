/**
 * R23-R24: Gravação e Validade
 * Cotação é imutável após gravação
 * Válida por 7 dias
 */

export interface CotacaoGravada {
  id: string;
  numero: number;
  entrada: any;
  resultado: any;
  data_calculo: string;
  valida_ate: string;
  imutavel: boolean;
}

export const DIAS_VALIDADE_COTACAO = 7;

export function calcularValidadeAte(data_calculo: string): string {
  const date = new Date(data_calculo);
  date.setDate(date.getDate() + DIAS_VALIDADE_COTACAO);
  return date.toISOString().split('T')[0];
}

export function validarCotacaoAindaValida(data_calculo: string, data_consulta: string): boolean {
  const valida_ate = calcularValidadeAte(data_calculo);
  return new Date(data_consulta) <= new Date(valida_ate);
}

export function marcarComoImutavel(cotacao: any): CotacaoGravada {
  return {
    ...cotacao,
    imutavel: true,
  };
}

export function tentarAlterarCotacaoGravada(cotacao: CotacaoGravada): boolean {
  // R23: Cotação gravada não pode ser alterada
  return !cotacao.imutavel;
}
