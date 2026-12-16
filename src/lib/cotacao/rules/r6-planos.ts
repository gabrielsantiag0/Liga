/**
 * R6-R8: Planos por categoria e regional
 * Determina quais planos estão disponíveis para cada categoria
 */

export interface PlanoInfo {
  plano: 'essencial' | 'principal' | 'motocicleta';
  servicos: number;
  disponivel: boolean;
}

export function getPlanosParaCategoria(categoria: string): PlanoInfo[] {
  const planosPorCategoria: Record<string, PlanoInfo[]> = {
    carro: [
      { plano: 'essencial', servicos: 19, disponivel: true },
      { plano: 'principal', servicos: 21, disponivel: true },
    ],
    importado: [
      { plano: 'principal', servicos: 21, disponivel: true },
    ],
    caminhonete_especial: [
      { plano: 'principal', servicos: 21, disponivel: true },
    ],
    van: [
      { plano: 'principal', servicos: 21, disponivel: true },
    ],
    caminhao: [
      { plano: 'principal', servicos: 21, disponivel: true },
    ],
    moto: [
      { plano: 'motocicleta', servicos: 19, disponivel: true },
    ],
  };

  return planosPorCategoria[categoria] || [];
}

export function validarPlanoParaCategoria(categoria: string, plano: string): boolean {
  const planos = getPlanosParaCategoria(categoria);
  return planos.some(p => p.plano === plano && p.disponivel);
}
