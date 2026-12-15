/**
 * R4: Find price range (faixa) for vehicle value
 * Rules:
 * - Value falls into a range if: range[0] <= value <= range[1]
 * - Both endpoints belong to the range
 */

import { getTabelaById, TabelaFaixa } from '../seed-data';

export interface Faixa {
  min: number;
  max: number;
  preco_essencial?: number;
  preco_principal?: number;
  preco_motocicleta?: number;
  participacao_tipo: 'fixa' | 'percentual';
}

export function findFaixa(
  tabela_id: string,
  valor_centavos: number
): Faixa | null {
  const tabela = getTabelaById(tabela_id);
  if (!tabela || !tabela.faixas) {
    return null;
  }

  const faixa = tabela.faixas.find((f) => valor_centavos >= f.min && valor_centavos <= f.max);

  if (!faixa) {
    return null;
  }

  return {
    min: faixa.min,
    max: faixa.max,
    preco_essencial: faixa.preco_essencial,
    preco_principal: faixa.preco_principal,
    preco_motocicleta: faixa.preco_motocicleta,
    participacao_tipo: faixa.participacao_tipo,
  };
}

export function getFaixaTuple(faixa: Faixa): [number, number] {
  return [faixa.min, faixa.max];
}
