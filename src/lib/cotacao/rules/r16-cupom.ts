/**
 * R16-R17: Cupom Desconto
 * 5%, 10%, 15% na mensalidade (não na adesão)
 */

export interface CupomDesconto {
  percentual: number;
  aplicavel: boolean;
  motivo?: string;
}

export function validarCupom(cupom_pct?: number): CupomDesconto {
  if (!cupom_pct) {
    return { percentual: 0, aplicavel: false };
  }

  if (![5, 10, 15].includes(cupom_pct)) {
    return { 
      percentual: 0, 
      aplicavel: false, 
      motivo: 'percentual_invalido (use 5, 10 ou 15)' 
    };
  }

  return { percentual: cupom_pct, aplicavel: true };
}

export function aplicarCupom(mensalidade_centavos: number, cupom_pct: number): number {
  if (cupom_pct <= 0) return mensalidade_centavos;
  
  const desconto = Math.round((mensalidade_centavos * cupom_pct) / 100);
  return mensalidade_centavos - desconto;
}
