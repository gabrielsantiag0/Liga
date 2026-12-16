'use client';

import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useRequireAuth } from '@/hooks/useAuth';
import PageHeader from '@/components/layout/PageHeader';
import { Download, FileText } from 'lucide-react';
import { exportarExcel, exportarPDF } from '@/lib/export';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

interface CotacaoData {
  id: string;
  entrada: any;
  resultado: any;
  data_calculo: string;
  valida_ate: string;
  plano_selecionado?: string;
}

const CORES_FUNIL = {
  iniciada: '#3b82f6',
  proposta: '#8b5cf6',
  valida: '#10b981',
  aceita: '#f59e0b',
  concluida: '#ef4444',
};

export default function FunilPage() {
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
      const dados = cotacoes.map(cot => ({
        id: cot.id,
        marca: cot.entrada?.marca || 'N/A',
        modelo: cot.entrada?.modelo || 'N/A',
        ano_modelo: cot.entrada?.ano_modelo || 0,
        uf: cot.entrada?.uf || 'N/A',
        status: cot.resultado?.status || 'N/A',
        valor_fipe: `R$ ${((cot.entrada?.valor_fipe_centavos || 0) / 100).toLocaleString('pt-BR')}`,
        plano_selecionado: cot.plano_selecionado || 'N/A',
        data_calculo: cot.data_calculo,
      }));
      exportarExcel(dados, 'funil-vendas');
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
        console.error('[FUNIL] Erro:', err);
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

  // Calcular etapas do funil
  const totalCotacoes = cotacoes.length;
  const propostasGeradas = cotacoes.filter(c => c.resultado).length;
  const propostasValidas = cotacoes.filter(c => {
    const valideAte = new Date(c.valida_ate);
    return valideAte > new Date() && c.resultado?.status === 'ok';
  }).length;
  const planosAceitos = cotacoes.filter(c => c.plano_selecionado).length;
  const negociacoesConcluidas = cotacoes.filter(c => c.plano_selecionado && new Date(c.valida_ate) > new Date()).length;

  const funilData = [
    { etapa: 'Cotações Iniciadas', valor: totalCotacoes, fill: CORES_FUNIL.iniciada },
    { etapa: 'Propostas Geradas', valor: propostasGeradas, fill: CORES_FUNIL.proposta },
    { etapa: 'Propostas Válidas', valor: propostasValidas, fill: CORES_FUNIL.valida },
    { etapa: 'Planos Aceitos', valor: planosAceitos, fill: CORES_FUNIL.aceita },
    { etapa: 'Negociações Concluídas', valor: negociacoesConcluidas, fill: CORES_FUNIL.concluida },
  ];

  // Calcular taxas de conversão
  const taxas = [
    { nome: 'Proposta → Iniciada', valor: totalCotacoes > 0 ? Math.round((propostasGeradas / totalCotacoes) * 100) : 0 },
    { nome: 'Válida → Proposta', valor: propostasGeradas > 0 ? Math.round((propostasValidas / propostasGeradas) * 100) : 0 },
    { nome: 'Aceito → Válida', valor: propostasValidas > 0 ? Math.round((planosAceitos / propostasValidas) * 100) : 0 },
    { nome: 'Concluída → Aceito', valor: planosAceitos > 0 ? Math.round((negociacoesConcluidas / planosAceitos) * 100) : 0 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950">
      <PageHeader title="Funil de Vendas" userEmail={authUser?.email} showBack={true} />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Título */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">📊 Funil de Vendas</h1>
          <p className="text-slate-400">Acompanhe a conversão de cotações em negociações</p>
        </div>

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
          {/* KPIs do Funil */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-12">
          {funilData.map((item, idx) => (
            <div
              key={idx}
              className="bg-gradient-to-br rounded-2xl shadow-xl p-6 text-white border-l-4"
              style={{
                backgroundImage: `linear-gradient(135deg, ${item.fill}dd 0%, ${item.fill}99 100%)`,
                borderLeftColor: item.fill,
              }}
            >
              <p className="text-xs font-semibold uppercase opacity-90 mb-2">{item.etapa}</p>
              <p className="text-3xl font-bold">{item.valor}</p>
              {idx > 0 && (
                <p className="text-xs mt-2 opacity-75">
                  {funilData[idx - 1].valor > 0
                    ? Math.round((item.valor / funilData[idx - 1].valor) * 100)
                    : 0}% conversão
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Gráfico do Funil */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-8 mb-12">
          <h3 className="text-lg font-semibold text-white mb-6">Fluxo de Conversão</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={funilData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis type="number" stroke="#94a3b8" />
              <YAxis dataKey="etapa" width={150} stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px', color: '#f1f5f9' }} />
              <Bar dataKey="valor" fill="#3b82f6" radius={[0, 8, 8, 0]}>
                {funilData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tabela de Taxas */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-8">
          <h3 className="text-lg font-semibold text-white mb-6">Taxa de Conversão por Etapa</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-600">
                  <th className="text-left py-3 px-4 text-slate-300 font-semibold">Etapa</th>
                  <th className="text-right py-3 px-4 text-slate-300 font-semibold">Taxa (%)</th>
                </tr>
              </thead>
              <tbody>
                {taxas.map((taxa, idx) => (
                  <tr key={idx} className="border-b border-slate-700 hover:bg-slate-700/30 transition">
                    <td className="py-3 px-4 text-slate-300">{taxa.nome}</td>
                    <td className="py-3 px-4 text-right">
                      <span className="inline-block px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 font-semibold">
                        {taxa.valor}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
