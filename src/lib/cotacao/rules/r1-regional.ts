/**
 * R1: Determine regional from UF (state)
 */

export const UF_TO_REGIONAL: Record<string, string> = {
  PR: 'sul',
  RS: 'sul',
  SC: 'sul',
  ES: 'sudeste',
  MG: 'sudeste',
  RJ: 'sudeste',
  SP: 'sudeste',
  DF: 'centro_oeste',
  GO: 'centro_oeste',
  MS: 'centro_oeste',
  MT: 'centro_oeste',
  AL: 'nordeste',
  BA: 'nordeste',
  CE: 'nordeste',
  MA: 'nordeste',
  PB: 'nordeste',
  PE: 'nordeste',
  PI: 'nordeste',
  RN: 'nordeste',
  SE: 'nordeste',
  AC: 'norte',
  AM: 'norte',
  AP: 'norte',
  PA: 'norte',
  RO: 'norte',
  RR: 'norte',
  TO: 'norte',
};

export function getRegionalByUF(uf: string): string {
  const regional = UF_TO_REGIONAL[uf.toUpperCase()];
  if (!regional) {
    throw new Error(`UF ${uf} não mapeado`);
  }
  return regional;
}
