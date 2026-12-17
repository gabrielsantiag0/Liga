'use client';

import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useRequireAuth } from '@/hooks/useAuth';
import PageHeader from '@/components/layout/PageHeader';
import { Download, FileText } from 'lucide-react';
import { exportarExcel, exportarPDF } from '@/lib/export';
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

interface CotacaoData {
  id: string;
  numero: number;
  entrada: any;
  resultado: any;
  data_calculo: string;
  valida_ate: string;
}

const CORES = {
  valida: '#10b981',
  fora_tabela: '#ef4444',
  laranja: '#f59e0b',
  azul: '#3b82f6',
  roxo: '#8b5cf6',
  rosa: '#ec4899',
};

export default function RelatoriosPage() {
  const { user: authUser, loading: authLoading } = useRequireAuth(['admin', 'gerente']);
  const router = useRouter();
  const [cotacoes, setCotacoes] = useState<CotacaoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const handleExportarExcel = () => {
    try {
      setExporting(true);
      const dados = cotacoes.map(cot => {
        const planoSelecionado = cot.resultado?.planos?.find((p: any) => p.selecionado || p.plano === cot.entrada?.plano_selecionado);

        return {
          numero: cot.numero,
          marca: cot.entrada?.marca || 'N/A',
          modelo: cot.entrada?.modelo || 'N/A',
          ano_modelo: cot.entrada?.ano_modelo || 0,
          uf: cot.entrada?.uf || 'N/A',
          categoria: cot.resultado?.categoria || '-',
          status: cot.resultado?.status || 'N/A',
          regional: cot.resultado?.regional || '-',
          tabela: cot.resultado?.tabela || '-',
          valor_fipe: `R$ ${((cot.entrada?.valor_fipe_centavos || 0) / 100).toLocaleString('pt-BR')}`,
          taxa_participacao: cot.resultado?.participacao?.bps ? `${(cot.resultado.participacao.bps / 100).toFixed(2)}%` : '-',
          plano_selecionado: cot.entrada?.plano_selecionado || cot.resultado?.plano_selecionado || '-',
          mensalidade_plano: planoSelecionado ? `R$ ${(planoSelecionado.mensalidade_final_centavos / 100).toLocaleString('pt-BR')}` : '-',
          adesao_plano: planoSelecionado ? `R$ ${(planoSelecionado.adesao_final_centavos / 100).toLocaleString('pt-BR')}` : '-',
          total_primeiro_mes: planoSelecionado ? `R$ ${((planoSelecionado.mensalidade_final_centavos + planoSelecionado.adesao_final_centavos) / 100).toLocaleString('pt-BR')}` : '-',
          usuario_email: authUser?.email || '-',
          data_calculo: new Date(cot.data_calculo).toLocaleDateString('pt-BR'),
          valida_ate: new Date(cot.valida_ate).toLocaleDateString('pt-BR'),
        };
      });
      exportarExcel(dados, 'relatorio-cotacoes');
    } finally {
      setExporting(false);
    }
  };

  const handleExportarPDF = async () => {
    try {
      setExporting(true);
      exportarPDF();
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await supabase
          .from('cotacoes')
          .select('*')
          .order('data_calculo', { ascending: false });

        setCotacoes(data || []);
      } catch (err) {
        console.error('[RELATORIOS] Erro:', err);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading) {
      fetchData();
    }
  }, [authLoading]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
          <p className="mt-4 text-slate-300">Carregando dados...</p>
        </div>
      </div>
    );
  }

  // Preparar dados para gráficos
  const statusData = [
    { name: 'Válidas', value: cotacoes.filter(c => c.resultado?.status === 'ok').length, fill: CORES.valida },
    { name: 'Fora Tabela', value: cotacoes.filter(c => c.resultado?.status !== 'ok').length, fill: CORES.fora_tabela },
  ];

  const regionalData = Array.from(
    cotacoes.reduce((acc, cot) => {
      const regional = cot.resultado?.regional || 'Desconhecido';
      acc.set(regional, (acc.get(regional) || 0) + 1);
      return acc;
    }, new Map())
  ).map(([regional, count]) => ({ regional, count }));

  const marcasData = Array.from(
    cotacoes.reduce((acc, cot) => {
      const marca = cot.entrada?.marca || 'Desconhecido';
      acc.set(marca, (acc.get(marca) || 0) + 1);
      return acc;
    }, new Map())
  ).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([marca, count]) => ({ marca, count }));

  const categoriasData = Array.from(
    cotacoes.reduce((acc, cot) => {
      const categoria = cot.resultado?.categoria || 'Desconhecido';
      acc.set(categoria, (acc.get(categoria) || 0) + 1);
      return acc;
    }, new Map())
  ).map(([categoria, count]) => ({ categoria, count }));

  const planosData = Array.from(
    cotacoes.reduce((acc, cot) => {
      cot.resultado?.planos?.forEach((p: any) => {
        const plano = p.plano || 'Desconhecido';
        acc.set(plano, (acc.get(plano) || 0) + 1);
      });
      return acc;
    }, new Map())
  ).map(([plano, count]) => ({ plano, count }));

  const valorTotal = cotacoes.reduce((sum, cot) => sum + (cot.entrada?.valor_fipe_centavos || 0), 0) / 100;
  const taxaConversao = cotacoes.length > 0
    ? Math.round((statusData[0].value / cotacoes.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950">
      <PageHeader title="Relatórios" userEmail={authUser?.email} showBack={true} />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Export Buttons */}
        <div className="flex gap-4 mb-8 flex-wrap">
          <button
            onClick={handleExportarExcel}
            disabled={exporting}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-all shadow-lg"
          >
            <Download size={18} />
            {exporting ? 'Exportando...' : 'Exportar Excel'}
          </button>
          <button
            onClick={handleExportarPDF}
            disabled={exporting}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-all shadow-lg"
          >
            <FileText size={18} />
            {exporting ? 'Exportando...' : 'Exportar PDF'}
          </button>
        </div>

        {/* Content to Export */}
        <div ref={contentRef}>
          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-xl p-6 text-white">
            <p className="text-sm font-semibold text-blue-100 uppercase">Total de Cotações</p>
            <p className="text-4xl font-bold mt-2">{cotacoes.length}</p>
          </div>
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl shadow-xl p-6 text-white">
            <p className="text-sm font-semibold text-emerald-100 uppercase">Taxa de Conversão</p>
            <p className="text-4xl font-bold mt-2">{taxaConversao}%</p>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-xl p-6 text-white">
            <p className="text-sm font-semibold text-purple-100 uppercase">Valor Total</p>
            <p className="text-2xl font-bold mt-2">R$ {valorTotal.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</p>
          </div>
          <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl shadow-xl p-6 text-white">
            <p className="text-sm font-semibold text-pink-100 uppercase">Plano Top</p>
            <p className="text-2xl font-bold mt-2">{planosData[0]?.plano || 'N/A'}</p>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Status Distribution */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-8">
            <h3 className="text-lg font-semibold text-white mb-6">Distribuição por Status</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" labelLine={false} label={({ name, value, percent }) => `${name}: ${value} (${((percent || 0) * 100).toFixed(0)}%)`} outerRadius={100} fill="#8884d8" dataKey="value">
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px', color: '#f1f5f9' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Regional Distribution */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-8">
            <h3 className="text-lg font-semibold text-white mb-6">Cotações por Regional</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={regionalData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="regional" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px', color: '#f1f5f9' }} />
                <Bar dataKey="count" fill={CORES.laranja} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Top 10 Brands */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-8 lg:col-span-2">
            <h3 className="text-lg font-semibold text-white mb-6">Top 10 Marcas</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={marcasData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" stroke="#94a3b8" />
                <YAxis dataKey="marca" type="category" stroke="#94a3b8" width={150} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px', color: '#f1f5f9' }} />
                <Bar dataKey="count" fill={CORES.azul} radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Categories */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-8">
            <h3 className="text-lg font-semibold text-white mb-6">Por Categoria de Veículo</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoriasData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="categoria" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px', color: '#f1f5f9' }} />
                <Bar dataKey="count" fill={CORES.roxo} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Plans */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-8">
            <h3 className="text-lg font-semibold text-white mb-6">Planos Mais Ofertados</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={planosData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ plano, count, percent }: any) => `${plano || 'N/A'}: ${count || 0} (${((percent || 0) * 100).toFixed(0)}%)`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {planosData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={[CORES.laranja, CORES.azul, CORES.roxo, CORES.rosa][index % 4]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => `${value} ofertados`}
                  labelFormatter={(label) => `Plano: ${label}`}
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px', color: '#f1f5f9' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
