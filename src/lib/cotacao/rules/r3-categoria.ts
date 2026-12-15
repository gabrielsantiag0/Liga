/**
 * R3: Determine vehicle category from vehicle list
 * Rules:
 * - Exact match wins over family match
 * - Family match = beginning of name matches
 * - If no match found, vehicle is "out of table"
 */

import { getVeiculosPorTabelaId } from '../seed-data';

export interface VehicleMatch {
  found: boolean;
  categoria?: string;
  modelo_full?: string;
}

export function matchVehicle(
  tabela_id: string,
  modelo: string
): VehicleMatch {
  const veiculos = getVeiculosPorTabelaId(tabela_id);
  if (!veiculos || veiculos.length === 0) {
    return { found: false };
  }

  const modeloNorm = modelo.toUpperCase();

  // Try exact match first (case-insensitive)
  const exactMatch = veiculos.find(v => v.modelo.toUpperCase() === modeloNorm);
  if (exactMatch) {
    return {
      found: true,
      categoria: exactMatch.categoria,
      modelo_full: exactMatch.modelo,
    };
  }

  // Try family match (beginning of name, case-insensitive)
  const familyMatch = veiculos.find(v => v.modelo.toUpperCase().startsWith(modeloNorm));
  if (familyMatch) {
    return {
      found: true,
      categoria: familyMatch.categoria,
      modelo_full: familyMatch.modelo,
    };
  }

  return { found: false };
}
