/**
 * R25-R26: Casos Especiais e Tratamento de Erros
 */

export interface CasoEspecial {
  condicao: boolean;
  motivo: string;
  acao: string;
}

export function validarCasosEspeciais(input: any): CasoEspecial[] {
  const casos: CasoEspecial[] = [];

  // R25: Veículo 0km (ano = ano_calculo)
  if (input.ano_modelo === new Date().getFullYear()) {
    casos.push({
      condicao: true,
      motivo: 'veiculo_zero_km',
      acao: 'aplicar_desconto_zero_km_10pct',
    });
  }

  // R25: Veículo muito novo (menos de 1 ano)
  const idadeAno = new Date().getFullYear() - input.ano_modelo;
  if (idadeAno < 1) {
    casos.push({
      condicao: true,
      motivo: 'veiculo_muito_novo',
      acao: 'validar_documentacao_completa',
    });
  }

  // R26: Sem modelo encontrado na tabela
  if (!input.modelo || input.modelo.trim() === '') {
    casos.push({
      condicao: true,
      motivo: 'modelo_nao_informado',
      acao: 'retornar_fora_da_tabela',
    });
  }

  return casos;
}

export function tratarErrosCotacao(erro: any): {
  erro_code: string;
  mensagem: string;
  acoes: string[];
} {
  const errors: Record<string, any> = {
    veiculo_nao_coberto: {
      erro_code: 'nao_coberto',
      mensagem: 'Este veículo não é coberto pelos nossos planos',
      acoes: ['contactar_vendedor', 'verificar_modelo', 'solicitar_tabela_atualizada'],
    },
    acima_do_teto: {
      erro_code: 'acima_teto',
      mensagem: 'Valor do veículo acima do teto máximo',
      acoes: ['contactar_gerente', 'verificar_tabela_preco'],
    },
    tabela_nao_encontrada: {
      erro_code: 'tabela_expirada',
      mensagem: 'Tabela de preços não disponível para esta data',
      acoes: ['usar_tabela_mais_recente', 'contactar_admin'],
    },
  };

  return errors[erro.code] || {
    erro_code: 'erro_desconhecido',
    mensagem: 'Erro ao processar cotação',
    acoes: ['contactar_suporte'],
  };
}
