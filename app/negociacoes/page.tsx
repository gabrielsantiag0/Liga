'use client';

import { useEffect, useState } from 'react';
import { fetchWithAuth } from '@/lib/api/client';
import { useRequireAuth } from '@/hooks/useAuth';
import PageHeader from '@/components/layout/PageHeader';
import { Filter, ChevronLeft, Home, CheckCircle2, XCircle, Clock } from 'lucide-react';

interface Negociacao {
  id: string;
  numero: number;
  cliente_nome: string;
  cliente_email: string;
  veiculo_marca: string;
  veiculo_modelo: string;
  etapa: string;
  status_cobertura: string;
  resposta_cliente: string | null;
  plano_aceito: string | null;
  data_criacao: string;
  data_aceitacao: string | null;
  data_rejeicao: string | null;
  vendedor_id: string | null;
  vendedor_email: string | null;
}

export default function NegociacoesPage() {
  const { user: authUser, loading: authLoading } = useRequireAuth(['admin', 'gerente', 'vendedor']);
  const [negociacoes, setNegociacoes] = useState<Negociacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterEtapa, setFilterEtapa] = useState('');
  const [filterVendedor, setFilterVendedor] = useState('');
  const [searchCliente, setSearchCliente] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [user, setUser] = useState<any>(null);
  const [perfil, setPerfil] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const itemsPerPage = 10;

  useEffect(() => {
    if (authLoading) return;

    if (authUser) {
      setUser({ id: authUser.id, email: authUser.email });
      carregarNegociacoes();
    }
  }, [authUser, authLoading]);

  const carregarNegociacoes = async () => {
    try {
      // O perfil vem da tabela usuarios, nao do user_metadata do Supabase Auth.
      const perfilRes = await fetchWithAuth('/api/auth/user-profile');
      const perfilData = await perfilRes.json();
      setPerfil(perfilData?.perfil ?? null);

      // A API resolve o filtro por perfil no servidor; consultar o Supabase
      // direto do navegador faz o RLS devolver lista vazia sem erro.
      const res = await fetchWithAuth('/api/negociacoes/list');
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data?.error || `Falha ao carregar negociações (HTTP ${res.status})`
        );
      }

      setNegociacoes(data.negociacoes || []);
    } catch (err) {
      console.error('[NEGOCIACOES PAGE] Erro ao carregar:', err);
      setLoadError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  // Aplicar filtros
  let negociacoesFiltr = negociacoes;

  if (filterEtapa) {
    negociacoesFiltr = negociacoesFiltr.filter(n => n.etapa === filterEtapa);
  }

  if (filterVendedor && perfil !== 'vendedor') {
    negociacoesFiltr = negociacoesFiltr.filter(n =>
      filterVendedor === 'leads' ? !n.vendedor_id : n.vendedor_id === filterVendedor
    );
  }

  if (searchCliente) {
    negociacoesFiltr = negociacoesFiltr.filter(n =>
      n.cliente_nome.toLowerCase().includes(searchCliente.toLowerCase()) ||
      n.cliente_email.toLowerCase().includes(searchCliente.toLowerCase())
    );
  }

  // Paginação
  const totalPages = Math.ceil(negociacoesFiltr.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const negociacoesPaginadas = negociacoesFiltr.slice(startIdx, startIdx + itemsPerPage);

  const stats = {
    total: negociacoes.length,
    novo_lead: negociacoes.filter(n => n.etapa === 'novo_lead').length,
    em_negociacao: negociacoes.filter(n => n.etapa === 'em_negociacao').length,
    venda: negociacoes.filter(n => n.etapa === 'venda').length,
    perdida: negociacoes.filter(n => n.etapa === 'perdida').length,
  };

  const getStatusCoberturaBadge = (status: string) => {
    switch (status) {
      case 'coberto':
        return { color: 'bg-green-900/30 border-green-700 text-green-300', label: '✅ Coberto' };
      case 'fora_da_tabela':
        return { color: 'bg-amber-900/30 border-amber-700 text-amber-300', label: '⚠️ Fora da Tabela' };
      case 'pendente':
      default:
        return { color: 'bg-yellow-900/30 border-yellow-700 text-yellow-300', label: '⏳ Pendente' };
    }
  };

  const getEtapaColor = (etapa: string) => {
    switch (etapa) {
      case 'novo_lead': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'em_negociacao': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'venda': return 'bg-green-100 text-green-800 border-green-300';
      case 'perdida': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getEtapaIcon = (etapa: string) => {
    switch (etapa) {
      case 'novo_lead': return <Clock className="w-4 h-4" />;
      case 'em_negociacao': return <Clock className="w-4 h-4" />;
      case 'venda': return <CheckCircle2 className="w-4 h-4" />;
      case 'perdida': return <XCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  const getEtapaLabel = (etapa: string) => {
    const labels: { [key: string]: string } = {
      novo_lead: '🆕 Novo Lead',
      cotacao: '📋 Cotação',
      em_negociacao: '🤝 Em Negociação',
      venda: '✅ Venda',
      perdida: '❌ Perdida',
    };
    return labels[etapa] || etapa;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 flex items-center justify-center">
        <p className="text-white">Carregando negociações...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950">
      <PageHeader title="Negociações" userEmail={user?.email} />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
            <p className="text-slate-400 text-sm mb-1">Total</p>
            <p className="text-2xl font-bold text-white">{stats.total}</p>
          </div>
          <div className="bg-blue-900/30 rounded-xl p-4 border border-blue-700">
            <p className="text-blue-300 text-sm mb-1">🆕 Novo Lead</p>
            <p className="text-2xl font-bold text-blue-300">{stats.novo_lead}</p>
          </div>
          <div className="bg-yellow-900/30 rounded-xl p-4 border border-yellow-700">
            <p className="text-yellow-300 text-sm mb-1">🤝 Negociando</p>
            <p className="text-2xl font-bold text-yellow-300">{stats.em_negociacao}</p>
          </div>
          <div className="bg-green-900/30 rounded-xl p-4 border border-green-700">
            <p className="text-green-300 text-sm mb-1">✅ Vendidas</p>
            <p className="text-2xl font-bold text-green-300">{stats.venda}</p>
          </div>
          <div className="bg-red-900/30 rounded-xl p-4 border border-red-700">
            <p className="text-red-300 text-sm mb-1">❌ Perdidas</p>
            <p className="text-2xl font-bold text-red-300">{stats.perdida}</p>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-6 mb-8">
          {/* Busca por cliente */}
          <div className="mb-6">
            <label className="text-white font-semibold text-sm mb-2 block">🔍 Buscar Cliente</label>
            <input
              type="text"
              placeholder="Nome ou email do cliente..."
              value={searchCliente}
              onChange={(e) => {
                setSearchCliente(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-orange-500 outline-none"
            />
          </div>

          {/* Filtro por Etapa */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="w-5 h-5 text-orange-400" />
              <h3 className="text-white font-semibold">Filtrar por Etapa</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setFilterEtapa('');
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  filterEtapa === ''
                    ? 'bg-orange-500 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                Todas
              </button>
              {['novo_lead', 'em_negociacao', 'venda', 'perdida'].map(etapa => (
                <button
                  key={etapa}
                  onClick={() => {
                    setFilterEtapa(etapa);
                    setCurrentPage(1);
                  }}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    filterEtapa === etapa
                      ? 'bg-orange-500 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {getEtapaLabel(etapa)}
                </button>
              ))}
            </div>
          </div>

          {/* Filtro por Vendedor (apenas para gerente/admin) */}
          {(perfil === 'gerente' || perfil === 'admin') && (
            <div>
              <label className="text-white font-semibold text-sm mb-2 block">👤 Filtrar por Vendedor</label>
              <select
                value={filterVendedor}
                onChange={(e) => {
                  setFilterVendedor(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-orange-500 outline-none"
              >
                <option value="">Todos os vendedores</option>
                <option value="leads">Leads Externos</option>
                {/* Adicionar vendedores dinamicamente se necessário */}
              </select>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="mb-4 flex justify-between items-center">
          <p className="text-slate-300 text-sm">
            Exibindo <span className="font-semibold">{negociacoesPaginadas.length}</span> de <span className="font-semibold">{negociacoesFiltr.length}</span> negociações
          </p>
        </div>

        {/* Lista */}
        {loadError ? (
          <div className="text-center py-12 bg-red-900/20 rounded-xl border border-red-700/50">
            <p className="text-red-300 text-lg font-semibold mb-2">
              Erro ao carregar as negociações
            </p>
            <p className="text-red-400/80 text-sm">{loadError}</p>
          </div>
        ) : negociacoesPaginadas.length === 0 ? (
          <div className="text-center py-12 bg-slate-800/50 rounded-xl border border-slate-700">
            <p className="text-slate-400">Nenhuma negociação encontrada</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {negociacoesPaginadas.map(neg => (
              <div key={neg.id} className="bg-slate-800/50 rounded-xl border border-slate-700 p-6 hover:border-orange-500/50 transition">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="text-lg font-bold text-white">
                        {neg.veiculo_marca} {neg.veiculo_modelo}
                      </h3>
                      <div className="flex gap-2">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-sm font-semibold ${getStatusCoberturaBadge(neg.status_cobertura).color}`}>
                          {getStatusCoberturaBadge(neg.status_cobertura).label}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-sm font-semibold ${getEtapaColor(neg.etapa)}`}>
                          {getEtapaIcon(neg.etapa)}
                          {getEtapaLabel(neg.etapa)}
                        </span>
                      </div>
                    </div>
                    <div className="text-slate-400 text-sm space-y-1 mt-2">
                      <p>👤 Cliente: {neg.cliente_nome}</p>
                      <p className="text-slate-500">📧 {neg.cliente_email}</p>
                      {!neg.vendedor_id && (
                        <p className="text-slate-500 mt-2">💼 Vendedor: Lead Externo</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-300 font-semibold">#{neg.numero}</p>
                    <p className="text-slate-500 text-sm">
                      {new Date(neg.data_criacao).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {neg.plano_aceito && (
                    <div>
                      <p className="text-slate-400 text-xs uppercase">Plano Aceito</p>
                      <p className="text-green-400 font-semibold">{neg.plano_aceito}</p>
                    </div>
                  )}
                  {neg.etapa === 'venda' && neg.data_aceitacao && (
                    <div>
                      <p className="text-slate-400 text-xs uppercase">Data Aceita</p>
                      <p className="text-green-400 font-semibold">
                        {new Date(neg.data_aceitacao).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  )}
                  {neg.etapa === 'perdida' && neg.data_rejeicao && (
                    <div>
                      <p className="text-slate-400 text-xs uppercase">Data Rejeitada</p>
                      <p className="text-red-400 font-semibold">
                        {new Date(neg.data_rejeicao).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  )}
                  {neg.resposta_cliente && (
                    <div>
                      <p className="text-slate-400 text-xs uppercase">Resposta</p>
                      <p className={neg.resposta_cliente === 'aceita' ? 'text-green-400 font-semibold' : 'text-red-400 font-semibold'}>
                        {neg.resposta_cliente === 'aceita' ? '✅ Aceita' : '❌ Rejeitada'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
            </div>

            {/* Paginação */}
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-slate-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-600"
                >
                  ← Anterior
                </button>

                <div className="flex gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-2 rounded-lg font-medium transition ${
                        currentPage === page
                          ? 'bg-orange-500 text-white'
                          : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-slate-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-600"
                >
                  Próxima →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
