/**
 * R2: Determine price table (tabela) valid for the quote date
 * Rules:
 * - Sudeste changed on 30/09/2026
 * - Other regions: same table since 30/09/2026
 * - If date is before the current table, use the previous one
 */

import { getTabelas } from '../seed-data';

export interface TabelaInfo {
  id: string;
  vigente_desde: string; // YYYY-MM-DD
  vigente_ate: string | null;
}

export function getTabelaForDate(
  regional: string,
  date: string
): TabelaInfo | null {
  const tabelas = getTabelas();

  // Find tables for this regional by filtering
  const tabelasRegional = Object.values(tabelas)
    .filter(t => t.regional === regional)
    .sort((a, b) => a.vigencia_inicio.localeCompare(b.vigencia_inicio))
    .map((t) => ({
      id: t.id,
      vigente_desde: t.vigencia_inicio,
      vigente_ate: t.vigencia_fim || null,
    }));

  if (!tabelasRegional.length) {
    return null;
  }

  // Find the table valid on the given date
  const validTabela = tabelasRegional.find((t) => {
    const dataInicio = new Date(t.vigente_desde);
    const dataFim = t.vigente_ate ? new Date(t.vigente_ate) : new Date('9999-12-31');
    const dataQuota = new Date(date);

    return dataQuota >= dataInicio && dataQuota <= dataFim;
  });

  return validTabela || null;
}
