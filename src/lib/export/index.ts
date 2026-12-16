import * as XLSX from 'xlsx';

interface CotacaoExport {
  numero?: number;
  id?: string;
  marca: string;
  modelo: string;
  ano_modelo: number;
  uf: string;
  status: string;
  valor_fipe: string;
  plano_selecionado?: string;
  data_calculo: string;
  valida_ate?: string;
  regional?: string;
  tabela?: string;
  categoria?: string;
  taxa_participacao?: string;
  mensalidade_plano?: string;
  adesao_plano?: string;
  total_primeiro_mes?: string;
  usuario_email?: string;
}

export const exportarExcel = (dados: CotacaoExport[], nomeArquivo: string = 'relatorio') => {
  try {
    const dadosFormatados = dados.map(cot => ({
      'Número': cot.numero || cot.id?.substring(0, 8) || '-',
      'Marca': cot.marca,
      'Modelo': cot.modelo,
      'Ano': cot.ano_modelo,
      'Estado': cot.uf,
      'Categoria': cot.categoria || '-',
      'Status': cot.status,
      'Regional': cot.regional || '-',
      'Tabela': cot.tabela || '-',
      'Valor FIPE': cot.valor_fipe,
      'Taxa (%)': cot.taxa_participacao || '-',
      'Plano': cot.plano_selecionado || '-',
      'Mensalidade': cot.mensalidade_plano || '-',
      'Adesão': cot.adesao_plano || '-',
      'Total 1º Mês': cot.total_primeiro_mes || '-',
      'Usuário': cot.usuario_email || '-',
      'Data Cálculo': cot.data_calculo,
      'Válida Até': cot.valida_ate || '-',
    }));

    const ws = XLSX.utils.json_to_sheet(dadosFormatados);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Cotações');

    // Ajustar largura das colunas para 18 campos
    ws['!cols'] = Array(18).fill({ wch: 15 });

    XLSX.writeFile(wb, `${nomeArquivo}-${new Date().toISOString().split('T')[0]}.xlsx`);
    return true;
  } catch (err) {
    console.error('[EXPORT] Erro ao exportar Excel:', err);
    return false;
  }
};

export const exportarPDF = () => {
  try {
    // Usar window.print() nativo - sem problemas com LAB colors
    setTimeout(() => {
      window.print();
    }, 100);
    return true;
  } catch (err) {
    console.error('[EXPORT] Erro ao exportar PDF:', err);
    return false;
  }
};
