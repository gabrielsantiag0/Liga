/**
 * R18-R21: Adicionais
 * Serviços extras que somam na mensalidade final
 */

export interface Adicional {
  codigo: string;
  nome: string;
  valor_centavos: number;
  disponivel: boolean;
}

export const ADICIONAIS_DISPONIVEIS: Adicional[] = [
  { codigo: 'vidros_75', nome: 'Cobertura Vidros 75%', valor_centavos: 1500, disponivel: true },
  { codigo: 'vidros_100', nome: 'Cobertura Vidros 100%', valor_centavos: 2500, disponivel: true },
  { codigo: 'mecanico', nome: 'Assistência Mecânica', valor_centavos: 3000, disponivel: true },
  { codigo: 'reboque', nome: 'Reboque 150km', valor_centavos: 2000, disponivel: true },
];

export function validarAdicionais(adicionais_marcados: string[]): { validos: string[], invalidos: string[] } {
  const validos: string[] = [];
  const invalidos: string[] = [];

  for (const cod of adicionais_marcados) {
    const existe = ADICIONAIS_DISPONIVEIS.some(a => a.codigo === cod && a.disponivel);
    if (existe) {
      validos.push(cod);
    } else {
      invalidos.push(cod);
    }
  }

  return { validos, invalidos };
}

export function calcularValorAdicionais(adicionais_marcados: string[]): number {
  const { validos } = validarAdicionais(adicionais_marcados);
  
  return validos.reduce((total, cod) => {
    const adicional = ADICIONAIS_DISPONIVEIS.find(a => a.codigo === cod);
    return total + (adicional?.valor_centavos || 0);
  }, 0);
}
