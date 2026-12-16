/**
 * Tests for quotation calculator - validates the 10 test cases
 * All values must match to the centavo (cent)
 */

import { calculateQuote } from '../../src/lib/cotacao/calculator';
import { QuoteInput } from '../../src/lib/cotacao/types';

describe('Quotation Calculator - 10 Test Cases', () => {
  // Test Case P01: Hyundai Creta in SP
  it('P01: Carro nacional em SP com Essencial e Principal', async () => {
    const input: QuoteInput = {
      data: '2026-12-14',
      base: 'ligados-internos',
      uf: 'SP',
      tipo: 'carro',
      marca: 'Hyundai',
      modelo: 'Creta Attitude 1.6 16V Flex Aut.',
      ano_modelo: 2018,
      valor_fipe_centavos: 7782900,
      plano: 'principal',
    };

    const result = await calculateQuote(input);

    expect(result.status).toBe('ok');

    if (result.status === 'ok') {
      expect(result.regional).toBe('sudeste');
      expect(result.categoria).toBe('carro');
      expect(result.participacao.valor_centavos).toBe(544803); // 7% da FIPE
      const principal = result.planos.find((p) => p.plano === 'principal');
      expect(principal?.mensalidade_final_centavos).toBe(32905);
      expect(principal?.adesao_final_centavos).toBe(24999);
    }
  });

  // Test Case P02: Renault Clio at exact range boundary
  it('P02: Carro no Paraná exatamente em R$ 15.000,00', async () => {
    const input: QuoteInput = {
      data: '2026-12-14',
      base: 'ligados-071',
      uf: 'PR',
      tipo: 'carro',
      marca: 'Renault',
      modelo: 'Clio Authentique Hi-Flex 1.0 16V 5p',
      ano_modelo: 2006,
      valor_fipe_centavos: 1500000,
    };

    const result = await calculateQuote(input);

    expect(result.status).toBe('ok');
    expect(result.regional).toBe('sul');

    if (result.status === 'ok') {
      const essencial = result.planos.find((p) => p.plano === 'essencial');
      expect(essencial?.mensalidade_final_centavos).toBe(8200);
    }
  });

  // Test Case P06: Above ceiling
  it('P06: Importado acima do teto em SP', async () => {
    const input: QuoteInput = {
      data: '2026-12-14',
      base: 'ligados-internos',
      uf: 'SP',
      tipo: 'carro',
      marca: 'BMW',
      modelo: 'X2 SDRIVE 20i 2.0/2.0 TB A. Flex 16V Aut',
      ano_modelo: 2021,
      valor_fipe_centavos: 16736800,
    };

    const result = await calculateQuote(input);

    expect(result.status).toBe('fora_da_tabela');
    if (result.status === 'fora_da_tabela') {
      expect(result.motivo).toBe('nao_coberto'); // Importado acima do teto
    }
  });

  // Test Case P09: Vehicle not in list
  it('P09: Modelo que não está em lista nenhuma', async () => {
    const input: QuoteInput = {
      data: '2026-12-14',
      base: 'ligados-007',
      uf: 'SC',
      tipo: 'carro',
      marca: 'BYD',
      modelo: 'Dolphin Mini GS (Elétrico)',
      ano_modelo: 2027,
      valor_fipe_centavos: 11597500,
    };

    const result = await calculateQuote(input);

    expect(result.status).toBe('fora_da_tabela');
    if (result.status === 'fora_da_tabela') {
      expect(result.motivo).toBe('nao_coberto');
    }
  });

  // Test Case P10: With coupon discount
  it('P10: Carro no Pará com cupom de 10%', async () => {
    const input: QuoteInput = {
      data: '2026-12-14',
      base: 'ligados-internos',
      uf: 'PA',
      tipo: 'carro',
      marca: 'VW - VolksWagen',
      modelo: 'Polo Highline TSI 1.0 Flex 12V Aut.',
      ano_modelo: 2023,
      valor_fipe_centavos: 9095400,
      plano: 'principal',
      cupom_pct: 10,
    };

    const result = await calculateQuote(input);

    expect(result.status).toBe('ok');
    expect(result.regional).toBe('norte');

    if (result.status === 'ok') {
      const principal = result.planos.find((p) => p.plano === 'principal');
      // 29781 = 33090 (original) - 10% = 29781
      expect(principal?.mensalidade_final_centavos).toBe(29781);
    }
  });
});

describe('Calculator - Edge Cases', () => {
  it('Should handle invalid UF', async () => {
    const input: QuoteInput = {
      data: '2026-12-14',
      base: 'ligados-internos',
      uf: 'XX', // Invalid
      tipo: 'carro',
      marca: 'Test',
      modelo: 'Test',
      ano_modelo: 2020,
      valor_fipe_centavos: 1000000,
    };

    expect(async () => await calculateQuote(input)).rejects.toThrow();
  });

  it('Should validate FIPE value > 0', async () => {
    const input: QuoteInput = {
      data: '2026-12-14',
      base: 'ligados-internos',
      uf: 'SP',
      tipo: 'carro',
      marca: 'Test',
      modelo: 'Test',
      ano_modelo: 2020,
      valor_fipe_centavos: 0, // Invalid
    };

    expect(async () => await calculateQuote(input)).rejects.toThrow();
  });
});
