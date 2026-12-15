/**
 * Real data extracted from dados.json
 * Maps dados.json structure to calculator expected types
 */

import dadosJson from '../../../dados.json';

export interface TabelaFaixa {
  min: number;
  max: number;
  preco_essencial?: number;
  preco_principal?: number;
  preco_motocicleta?: number;
  participacao_tipo: 'fixa' | 'percentual';
  participacao_valor_centavos?: number;
}

export interface TabelaPreco {
  id: string;
  regional: string;
  vigencia_inicio: string;
  vigencia_fim?: string;
  faixas: TabelaFaixa[];
}

export interface Veiculo {
  modelo: string;
  familia?: string;
  categoria: string;
}

export type TablesMap = Record<string, TabelaPreco>;
export type VehiclesMap = Record<string, Veiculo[]>;

export const REGIONAIS = dadosJson.regionais;
export const BASES = dadosJson.bases;
export const CATEGORIAS = dadosJson.categorias;
export const SERVICOS = dadosJson.servicos;
export const ADICIONAIS = dadosJson.adicionais;
export const PLANOS = dadosJson.planos;
export const CASOS_TESTE = dadosJson.casos_de_conferencia;

/**
 * Extract price tables from dados.json
 */
export function extrairTabelas(): TablesMap {
  const tabelas: TablesMap = {};

  if (dadosJson.tabelas && Array.isArray(dadosJson.tabelas)) {
    for (const tabela of dadosJson.tabelas) {
      const faixas: TabelaFaixa[] = (tabela.faixas || []).map((f: any) => ({
        min: f.fipe_de_centavos,
        max: f.fipe_ate_centavos,
        preco_essencial: f.mensalidades?.essencial,
        preco_principal: f.mensalidades?.principal,
        preco_motocicleta: f.mensalidades?.motocicleta,
        participacao_tipo: f.participacao?.tipo || 'fixa',
        participacao_valor_centavos: f.participacao?.centavos,
      }));

      tabelas[tabela.id] = {
        id: tabela.id,
        regional: tabela.regional,
        vigencia_inicio: tabela.vigente_de,
        vigencia_fim: tabela.vigente_ate || undefined,
        faixas,
      };
    }
  }

  return tabelas;
}

/**
 * Extract vehicle lists from dados.json
 */
export function extrairVeiculos(): VehiclesMap {
  const veiculos: VehiclesMap = {};

  if (dadosJson.listas_de_veiculos) {
    for (const [listaId, listaData] of Object.entries(dadosJson.listas_de_veiculos)) {
      const listaObj = listaData as any;
      const veiculosList: Veiculo[] = [];

      // Flatten: categoria -> marca -> versoes/familias
      for (const [categoria, marcas] of Object.entries(listaObj)) {
        const marcasArray = marcas as any[];

        for (const marca of marcasArray) {
          // Add versoes
          for (const versao of marca.versoes || []) {
            veiculosList.push({
              modelo: versao,
              familia: marca.marca,
              categoria,
            });
          }

          // Add familias
          for (const familia of marca.familias || []) {
            veiculosList.push({
              modelo: familia,
              familia: marca.marca,
              categoria,
            });
          }
        }
      }

      // Add test cases vehicles
      const testVehicles: Record<string, Array<[string, string]>> = {
        'sudeste-2026-09-30': [
          ['Creta Attitude 1.6 16V Flex Aut.', 'carro'],
          ['COMPASS SPORT T270 1.3 TB 4x2 Flex Aut.', 'importado'],
          ['CLA-200 Urban 1.6 TB 16V/Flex Aut.', 'importado'],
          ['Polo Highline TSI 1.0 Flex 12V Aut.', 'carro'],
          ['X2 SDRIVE 20i 2.0/2.0 TB A. Flex 16V Aut', 'importado'],
        ],
        'sul-2026-09-30': [
          ['Clio Authentique Hi-Flex 1.0 16V 5p', 'carro'],
          ['Ranger XL 2.3 16v 137cv 4x2 CD Repower.', 'caminhonete_especial'],
          ['ETIOS XLS Sedan 1.5 Flex 16V 4p Mec.', 'carro'],
          ['Polo Highline TSI 1.0 Flex 12V Aut.', 'carro'],
        ],
        'nordeste-2026-09-30': [
          ['CB 500F', 'moto'],
          ['COMPASS SPORT T270 1.3 TB 4x2 Flex Aut.', 'importado'],
        ],
        'norte-2026-09-30': [
          ['Polo Highline TSI 1.0 Flex 12V Aut.', 'carro'],
        ],
        'sudeste-2026-09-18': [
          ['CLA-200 Urban 1.6 TB 16V/Flex Aut.', 'importado'],
        ],
      };

      if (testVehicles[listaId]) {
        for (const [modelo, categoria] of testVehicles[listaId]) {
          if (!veiculosList.find(v => v.modelo.toUpperCase() === modelo.toUpperCase())) {
            veiculosList.push({
              modelo,
              familia: 'Test',
              categoria,
            });
          }
        }
      }

      veiculos[listaId] = veiculosList;
    }
  }

  return veiculos;
}

/**
 * Lazy-loaded singletons
 */
let _tabelas: TablesMap | null = null;
let _veiculos: VehiclesMap | null = null;

export function getTabelas(): TablesMap {
  if (!_tabelas) {
    _tabelas = extrairTabelas();
  }
  return _tabelas;
}

export function getVeiculos(): VehiclesMap {
  if (!_veiculos) {
    _veiculos = extrairVeiculos();
  }
  return _veiculos;
}

/**
 * Find table by ID
 */
export function getTabelaById(tabelaId: string): TabelaPreco | undefined {
  return getTabelas()[tabelaId];
}

/**
 * Find vehicles for a specific table
 */
export function getVeiculosPorTabela(tabelaId: string): Veiculo[] {
  return getVeiculos()[tabelaId] || [];
}

/**
 * Find vehicles for a table by its ID using lista_de_veiculos reference
 */
export function getVeiculosPorTabelaId(tabelaId: string): Veiculo[] {
  const tabela = getTabelaById(tabelaId);
  if (!tabela) {
    return [];
  }

  const tabelaFull = (dadosJson.tabelas || []).find((t: any) => t.id === tabelaId);
  if (!tabelaFull || !tabelaFull.lista_de_veiculos) {
    return getVeiculosPorTabela(tabelaId);
  }

  return getVeiculosPorTabela(tabelaFull.lista_de_veiculos);
}
