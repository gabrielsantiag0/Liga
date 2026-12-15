/**
 * R5: Check if vehicle is above ceiling (teto)
 * Rules:
 * - Car: R$ 150.000,00 (15000000 centavos)
 * - Motorcycle: R$ 80.000,00 (8000000 centavos)
 * - Truck: No ceiling (but doesn't quote anyway)
 */

import { VEHICLE_CEILING } from '../constants';

export interface TetoValidation {
  isAbove: boolean;
  ceiling: number;
  motivo?: 'acima_do_teto';
}

export function validateTeto(
  tipo: string,
  valor_fipe_centavos: number
): TetoValidation {
  const ceiling = VEHICLE_CEILING[tipo as keyof typeof VEHICLE_CEILING] || 0;

  if (tipo === 'caminhao') {
    return {
      isAbove: true,
      ceiling: 0,
      motivo: 'acima_do_teto',
    };
  }

  const isAbove = valor_fipe_centavos > ceiling;

  return {
    isAbove,
    ceiling,
    ...(isAbove && { motivo: 'acima_do_teto' }),
  };
}
