// Simple RAG indexer for playbook rules
// No external API - just keyword matching

const RULES = {
  'R1': 'Regional sai do estado de circulação',
  'R2': 'Base com uma regional só - sem estado obrigatório',
  'R3': 'Base precisa ter regional habilitada',
  'R4': 'Tabela vigente na data da cotação',
  'R5': 'Tipo diz categorias do veículo',
  'R6': 'Lista de veículos da tabela',
  'R7': 'Normalização de marca e modelo',
  'R8': 'Busca na lista - versão exata vence família',
  'R9': 'Ano mínimo na categoria',
  'R10': 'Faixa pelo valor FIPE',
  'R11': 'Teto - acima não cota',
  'R12': 'Planos na faixa',
  'R13': 'Plano escolhido precisa estar disponível',
  'R14': 'Adesão de tabela',
  'R15': 'Participação fixa ou percentual',
  'R16': 'Rastreador - apenas informativo',
  'R17': 'Arredondamento meio centavo pra cima',
  'R18': 'Serviços de um plano por regional',
  'R19': 'Adicionais oferecidos',
  'R20': 'Adicional soma na mensalidade final',
  'R21': 'Adicionais conflitantes',
  'R22': 'Cupom desconto na mensalidade',
  'R23': 'Adesão pode ser combinada',
  'R24': 'Mensalidade não é editável',
  'R25': 'Validade proposta = data + 7 dias',
  'R26': 'Gravação como retrato imutável',
};

export function findApplicableRules(context: string): string[] {
  const keywords = context.toLowerCase().split(/\s+/);
  const applicable: string[] = [];

  const ruleKeywords: Record<string, string[]> = {
    'R1': ['regional', 'estado', 'uf', 'circulação'],
    'R2': ['regional', 'base', 'estado'],
    'R3': ['base', 'regional', 'habilitada'],
    'R4': ['tabela', 'vigente', 'data', 'data'],
    'R5': ['tipo', 'categoria', 'carro', 'moto', 'caminhao'],
    'R6': ['lista', 'veículos', 'tabela'],
    'R7': ['normalização', 'marca', 'modelo', 'acento'],
    'R8': ['busca', 'lista', 'versão', 'família'],
    'R9': ['ano', 'mínimo', 'categoria'],
    'R10': ['faixa', 'valor', 'fipe'],
    'R11': ['teto', 'acima', 'fipe'],
    'R12': ['plano', 'faixa', 'mensalidade'],
    'R13': ['plano', 'escolhido', 'disponível'],
    'R14': ['adesão', 'tabela'],
    'R15': ['participação', 'fipe', 'percentual'],
    'R16': ['rastreador'],
    'R17': ['arredondamento', 'centavo'],
    'R18': ['serviços', 'plano', 'regional'],
    'R19': ['adicionais', 'oferecidos'],
    'R20': ['adicional', 'mensalidade'],
    'R21': ['adicionais', 'conflitantes'],
    'R22': ['cupom', 'desconto', 'mensalidade'],
    'R23': ['adesão', 'combinada'],
    'R24': ['mensalidade', 'editável'],
    'R25': ['validade', 'proposta', 'dias'],
    'R26': ['gravação', 'retrato', 'cotação'],
  };

  for (const [rule, keywords_list] of Object.entries(ruleKeywords)) {
    if (keywords_list.some(kw => keywords.includes(kw))) {
      applicable.push(rule);
    }
  }

  return applicable;
}

export function getRule(ruleId: string): string {
  return RULES[ruleId as keyof typeof RULES] || 'Regra não encontrada';
}

export function getAllRules(): Record<string, string> {
  return RULES;
}
