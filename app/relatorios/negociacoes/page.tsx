'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useRequireAuth } from '@/hooks/useAuth';
import PageHeader from '@/components/layout/PageHeader';
import { Download, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

interface Negociacao {
  id: string;
  numero: number;
  cliente_nome: string;
  cliente_email: string;
  veiculo_marca: string;
  veiculo_modelo: string;
  etapa: string;
  resposta_cliente: string | null;
  plano_aceito: string | null;
  data_criacao: string;
  data_aceitacao: string | null;
  data_rejeicao: string | null;
  vendedor_id: string | null;
}

export default function RelatorioNegociacoesPage() {
  const { user: authUser, loading: authLoading } = useRequireAuth(['admin', 'gerente']);
  const [negociacoes, setNegociacoes] = useState<Negociacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  // Filtros
  const [filterEtapa, setFilterEtapa] = useState('');
  const [filterDataInicio, setFilterDataInicio] = useState('');
  const [filterDataFim, setFilterDataFim] = useState('');
  const [filterVendedor, setFilterVendedor] = useState('');
  const [searchCliente, setSearchCliente] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (authUser) {
      setUser({ id: authUser.id, email: authUser.email });
      carregarNegociacoes();
    }
  }, [authUser, authLoading]);

  const carregarNegociacoes = async () => {
    try {
      let query = supabase.from('negociacoes').select('*');
      const { data, error } = await query.order('data_criacao', { ascending: false });

      if (error) throw error;
      setNegociacoes(data || []);
    } catch (err) {
      console.error('Erro ao carregar negociações:', err);
      toast.error('Erro ao carregar relatório');
    } finally {
      setLoading(false);
    }
  };

  // Aplicar filtros
  let negociacoesFiltradas = negociacoes;

  if (filterEtapa) {
    negociacoesFiltradas = negociacoesFiltradas.filter(n => n.etapa === filterEtapa);
  }

  if (searchCliente) {
    negociacoesFiltradas = negociacoesFiltradas.filter(n =>
      n.cliente_nome.toLowerCase().includes(searchCliente.toLowerCase()) ||
      n.cliente_email.toLowerCase().includes(searchCliente.toLowerCase())
    );
  }

  if (filterDataInicio) {
    const dataInicio = new Date(filterDataInicio);
    negociacoesFiltradas = negociacoesFiltradas.filter(n =>
      new Date(n.data_criacao) >= dataInicio
    );
  }

  if (filterDataFim) {
    const dataFim = new Date(filterDataFim);
    dataFim.setHours(23, 59, 59);
    negociacoesFiltradas = negociacoesFiltradas.filter(n =>
      new Date(n.data_criacao) <= dataFim
    );
  }

  // Export para Excel
  const exportarExcel = () => {
    try {
      const csv = [
        ['#', 'Cliente', 'Email', 'Veículo', 'Etapa', 'Data', 'Status', 'Plano'].join(','),
        ...negociacoesFiltradas.map(n =>
          [
            n.numero,
            `"${n.cliente_nome}"`,
            n.cliente_email,
            `"${n.veiculo_marca} ${n.veiculo_modelo}"`,
            n.etapa,
            new Date(n.data_criacao).toLocaleDateString('pt-BR'),
            n.resposta_cliente || 'Aguardando',
            n.plano_aceito || '-'
          ].join(',')
        )
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `relatorio-negociacoes-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);

      toast.success('✅ Relatório exportado com sucesso!');
    } catch (err) {
      console.error('Erro ao exportar:', err);
      toast.error('Erro ao exportar relatório');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <p className="text-white">Carregando relatório...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <PageHeader title="Relatório de Negociações" userEmail={user?.email} />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {/* Filtros */}
        <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-6 mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Filter className="w-5 h-5 text-orange-400" />
            <h2 className="text-lg font-semibold text-white">Filtros Avançados</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            {/* Busca Cliente */}
            <div>
              <label className="text-slate-300 text-sm mb-2 block">🔍 Cliente</label>
              <input
                type="text"
                placeholder="Nome ou email..."
                value={searchCliente}
                onChange={(e) => setSearchCliente(e.target.value)}
                className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 text-sm"
              />
            </div>

            {/* Filtro Etapa */}
            <div>
              <label className="text-slate-300 text-sm mb-2 block">📊 Etapa</label>
              <select
                value={filterEtapa}
                onChange={(e) => setFilterEtapa(e.target.value)}
                className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 text-sm"
              >
                <option value="">Todas</option>
                <option value="novo_lead">Novo Lead</option>
                <option value="em_negociacao">Em Negociação</option>
                <option value="venda">Venda</option>
                <option value="perdida">Perdida</option>
              </select>
            </div>

            {/* Data Início */}
            <div>
              <label className="text-slate-300 text-sm mb-2 block">📅 De</label>
              <input
                type="date"
                value={filterDataInicio}
                onChange={(e) => setFilterDataInicio(e.target.value)}
                className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 text-sm"
              />
            </div>

            {/* Data Fim */}
            <div>
              <label className="text-slate-300 text-sm mb-2 block">📅 Até</label>
              <input
                type="date"
                value={filterDataFim}
                onChange={(e) => setFilterDataFim(e.target.value)}
                className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 text-sm"
              />
            </div>

            {/* Export */}
            <div className="flex items-end">
              <button
                onClick={exportarExcel}
                className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
              >
                <Download size={16} /> Exportar CSV
              </button>
            </div>
          </div>

          <p className="text-slate-400 text-sm">
            Exibindo <span className="font-semibold">{negociacoesFiltradas.length}</span> de <span className="font-semibold">{negociacoes.length}</span> negociações
          </p>
        </div>

        {/* Tabela */}
        {negociacoesFiltradas.length === 0 ? (
          <div className="text-center py-12 bg-slate-800/50 rounded-xl border border-slate-700">
            <p className="text-slate-400">Nenhuma negociação encontrada com os filtros aplicados</p>
          </div>
        ) : (
          <div className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-700/50">
                  <tr>
                    <th className="text-left py-3 px-4 text-slate-300 font-semibold">#</th>
                    <th className="text-left py-3 px-4 text-slate-300 font-semibold">Cliente</th>
                    <th className="text-left py-3 px-4 text-slate-300 font-semibold">Veículo</th>
                    <th className="text-left py-3 px-4 text-slate-300 font-semibold">Etapa</th>
                    <th className="text-left py-3 px-4 text-slate-300 font-semibold">Status</th>
                    <th className="text-left py-3 px-4 text-slate-300 font-semibold">Data</th>
                    <th className="text-left py-3 px-4 text-slate-300 font-semibold">Plano</th>
                  </tr>
                </thead>
                <tbody>
                  {negociacoesFiltradas.map(neg => (
                    <tr key={neg.id} className="border-t border-slate-700 hover:bg-slate-700/30 transition">
                      <td className="py-3 px-4 text-white font-semibold">#{neg.numero}</td>
                      <td className="py-3 px-4">
                        <div className="text-white">{neg.cliente_nome}</div>
                        <div className="text-slate-400 text-xs">{neg.cliente_email}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-200">{neg.veiculo_marca} {neg.veiculo_modelo}</td>
                      <td className="py-3 px-4">
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-200">
                          {neg.etapa}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          neg.resposta_cliente === 'aceita' ? 'bg-green-500/20 text-green-200' :
                          neg.resposta_cliente === 'rejeita' ? 'bg-red-500/20 text-red-200' :
                          'bg-slate-500/20 text-slate-200'
                        }`}>
                          {neg.resposta_cliente === 'aceita' ? '✅ Aceita' :
                           neg.resposta_cliente === 'rejeita' ? '❌ Rejeitada' :
                           '⏳ Aguardando'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-sm">
                        {new Date(neg.data_criacao).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="py-3 px-4 text-slate-200 font-semibold">{neg.plano_aceito || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
