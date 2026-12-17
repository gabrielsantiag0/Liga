'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '@/lib/supabase/client';
import { fetchWithAuth } from '@/lib/api/client';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/layout/PageHeader';
import { useRequireAuth } from '@/hooks/useAuth';
import { Archive, ChevronLeft, ChevronRight, Filter, X, Mail } from 'lucide-react';
import EnviarPropostaModal from '@/components/email/EnviarPropostaModal';

const ITEMS_PER_PAGE = 10;

interface Cotacao {
  id: string;
  numero: number;
  data_calculo: string;
  entrada: any;
  resultado: any;
  valida_ate: string;
  user_id: string;
  email?: string;
  arquivada: boolean;
  archived_at?: string;
}

export default function HistoricoPage() {
  const { user: authUser, loading: authLoading } = useRequireAuth(['admin', 'gerente', 'vendedor']);
  const [cotacoes, setCotacoes] = useState<Cotacao[]>([]);
  const [filteredCotacoes, setFilteredCotacoes] = useState<Cotacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [archiving, setArchiving] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [selectedCotacao, setSelectedCotacao] = useState<Cotacao | null>(null);

  // Filtros
  const [filterMarca, setFilterMarca] = useState('');
  const [filterModelo, setFilterModelo] = useState('');
  const [filterDataDe, setFilterDataDe] = useState('');
  const [filterDataAte, setFilterDataAte] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const router = useRouter();

  // Carrega cotações
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Auto-arquivar cotações expiradas
        await fetch('/api/cotacoes/auto-archive', { method: 'POST' });

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push('/login');
          return;
        }
        setUser(user);

        // Buscar TODAS as cotações com email do usuário
        const res = await fetchWithAuth('/api/cotacoes/list');
        const apiData = await res.json();

        if (!res.ok || !apiData.success) {
          throw new Error(
            apiData.error || `Falha ao carregar cotações (HTTP ${res.status})`
          );
        }

        setCotacoes(apiData.cotacoes || []);
        setTotalItems(apiData.cotacoes?.length || 0);
      } catch (err) {
        console.error('[HISTORICO] ❌ Erro:', err);
        setLoadError(err instanceof Error ? err.message : 'Erro desconhecido');
        toast.error('Não foi possível carregar o histórico');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  // Aplica filtros
  useEffect(() => {
    let filtered = cotacoes;

    // Filtrar por status de arquivo
    if (!showArchived) {
      filtered = filtered.filter(c => !c.arquivada);
    } else {
      filtered = filtered.filter(c => c.arquivada);
    }

    // Filtrar por marca
    if (filterMarca) {
      filtered = filtered.filter(c =>
        c.entrada.marca.toLowerCase().includes(filterMarca.toLowerCase())
      );
    }

    // Filtrar por modelo
    if (filterModelo) {
      filtered = filtered.filter(c =>
        c.entrada.modelo.toLowerCase().includes(filterModelo.toLowerCase())
      );
    }

    // Filtrar por data (de)
    if (filterDataDe) {
      filtered = filtered.filter(c =>
        new Date(c.data_calculo) >= new Date(filterDataDe)
      );
    }

    // Filtrar por data (até)
    if (filterDataAte) {
      const dataAte = new Date(filterDataAte);
      dataAte.setHours(23, 59, 59);
      filtered = filtered.filter(c =>
        new Date(c.data_calculo) <= dataAte
      );
    }

    // Filtrar por status
    if (filterStatus) {
      filtered = filtered.filter(c => {
        if (filterStatus === 'ok') return c.resultado?.status === 'ok';
        if (filterStatus === 'fora') return c.resultado?.status !== 'ok';
        return true;
      });
    }

    setFilteredCotacoes(filtered);
    setCurrentPage(1);
  }, [
    cotacoes,
    showArchived,
    filterMarca,
    filterModelo,
    filterDataDe,
    filterDataAte,
    filterStatus,
  ]);

  const handleSelectAll = () => {
    if (selectedIds.size === filteredCotacoes.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredCotacoes.map(c => c.id)));
    }
  };

  const handleSelectOne = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleArchive = async () => {
    if (selectedIds.size === 0) {
      toast.error('Selecione pelo menos uma cotação');
      return;
    }

    setShowConfirmModal(true);
  };

  const confirmArchive = async () => {
    setShowConfirmModal(false);
    setArchiving(true);
    try {
      const res = await fetch('/api/cotacoes/archive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: Array.from(selectedIds) }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      // Recarregar cotações do banco
      const { data: updatedData } = await supabase
        .from('cotacoes')
        .select('*')
        .order('data_calculo', { ascending: false });

      setCotacoes(updatedData || []);
      setSelectedIds(new Set());
      toast.success(data.message);
    } catch (err) {
      console.error('[HISTORICO] ❌ Erro:', err);
      toast.error('Erro ao arquivar cotações');
    } finally {
      setArchiving(false);
    }
  };

  const clearFilters = () => {
    setFilterMarca('');
    setFilterModelo('');
    setFilterDataDe('');
    setFilterDataAte('');
    setFilterStatus('');
  };

  const hasFilters = filterMarca || filterModelo || filterDataDe || filterDataAte || filterStatus;

  // Extrair marcas e modelos únicos das cotações
  const marcasDisponiveis = Array.from(
    new Set(
      cotacoes
        .filter(c => !showArchived ? !c.arquivada : c.arquivada)
        .map(c => c.entrada.marca)
        .filter(Boolean)
    )
  ).sort();

  const modelosDisponiveis = Array.from(
    new Set(
      cotacoes
        .filter(c => !showArchived ? !c.arquivada : c.arquivada)
        .map(c => c.entrada.modelo)
        .filter(Boolean)
    )
  ).sort();

  // Paginação
  const paginatedCotacoes = filteredCotacoes.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );
  const totalPages = Math.ceil(filteredCotacoes.length / ITEMS_PER_PAGE);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950">
        <p className="text-white">Carregando histórico...</p>
      </div>
    );
  }

  const ativasCount = cotacoes.filter(c => !c.arquivada).length;
  const arquivadasCount = cotacoes.filter(c => c.arquivada).length;

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950">

      <PageHeader title="Histórico de Cotações" userEmail={user?.email} />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* Toggle e Filtros */}
        <div className="mb-8 space-y-6">
          {/* Tabs Ativas/Arquivadas */}
          <div className="flex gap-2 p-1 bg-slate-800/50 rounded-xl border border-slate-700">
            <button
              type="button"
              onClick={() => setShowArchived(false)}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition ${
                !showArchived
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30'
                  : 'bg-slate-700 text-slate-400 hover:text-slate-300'
              }`}
            >
              ✓ Ativas ({ativasCount})
            </button>
            <button
              type="button"
              onClick={() => setShowArchived(true)}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition ${
                showArchived
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30'
                  : 'bg-slate-700 text-slate-400 hover:text-slate-300'
              }`}
            >
              📦 Arquivadas ({arquivadasCount})
            </button>
          </div>

          {/* Filtros */}
          <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-orange-400" />
              <h3 className="text-white font-semibold">Filtros</h3>
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="ml-auto text-xs px-3 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg flex items-center gap-1 transition"
                >
                  <X className="w-4 h-4" /> Limpar
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <select
                value={filterMarca}
                onChange={(e) => setFilterMarca(e.target.value)}
                className="px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-orange-400 outline-none cursor-pointer"
              >
                <option value="">Todas as marcas</option>
                {marcasDisponiveis.map(marca => (
                  <option key={marca} value={marca}>{marca}</option>
                ))}
              </select>

              <select
                value={filterModelo}
                onChange={(e) => setFilterModelo(e.target.value)}
                className="px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-orange-400 outline-none cursor-pointer"
              >
                <option value="">Todos os modelos</option>
                {modelosDisponiveis.map(modelo => (
                  <option key={modelo} value={modelo}>{modelo}</option>
                ))}
              </select>
              <input
                type="date"
                value={filterDataDe}
                onChange={(e) => setFilterDataDe(e.target.value)}
                className="px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-orange-400 outline-none"
              />
              <input
                type="date"
                value={filterDataAte}
                onChange={(e) => setFilterDataAte(e.target.value)}
                className="px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-orange-400 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-orange-400 outline-none cursor-pointer"
              >
                <option value="">Todos os status</option>
                <option value="ok">✅ Coberto</option>
                <option value="fora">❌ Fora</option>
              </select>
            </div>
          </div>

          {/* Seleção e Ações */}
          {!showArchived && paginatedCotacoes.length > 0 && (
            <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4 flex items-center justify-between">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  ref={(el) => {
                    if (el) {
                      el.indeterminate = selectedIds.size > 0 && selectedIds.size !== paginatedCotacoes.length;
                    }
                  }}
                  checked={selectedIds.size > 0 && selectedIds.size === paginatedCotacoes.length}
                  onChange={handleSelectAll}
                  className="w-5 h-5 cursor-pointer"
                />
                <span className="text-slate-300 text-sm">
                  {selectedIds.size > 0 ? `${selectedIds.size} selecionada(s)` : 'Selecionar tudo'}
                </span>
              </label>

              {selectedIds.size > 0 && (
                <button
                  onClick={handleArchive}
                  disabled={archiving}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg flex items-center gap-2 transition disabled:opacity-50"
                >
                  <Archive className="w-4 h-4" />
                  Arquivar ({selectedIds.size})
                </button>
              )}
            </div>
          )}
        </div>

        {/* Lista de Cotações */}
        {loadError ? (
          <div className="text-center py-12 bg-red-900/20 rounded-xl border border-red-700/50">
            <p className="text-red-300 text-lg font-semibold mb-2">
              Erro ao carregar o histórico
            </p>
            <p className="text-red-400/80 text-sm">{loadError}</p>
          </div>
        ) : paginatedCotacoes.length === 0 ? (
          <div className="text-center py-12 bg-slate-800/50 rounded-xl border border-slate-700">
            <p className="text-slate-400 text-lg">
              {showArchived ? 'Nenhuma cotação arquivada' : 'Nenhuma cotação ativa'}
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-8">
              {paginatedCotacoes.map((cotacao) => (
                <div
                  key={cotacao.id}
                  className={`group rounded-xl shadow-lg border transition-all duration-300 overflow-hidden ${
                    cotacao.resultado?.status === 'ok'
                      ? 'bg-gradient-to-br from-emerald-900/20 to-emerald-950/20 border-emerald-700/50'
                      : 'bg-gradient-to-br from-amber-900/20 to-amber-950/20 border-amber-700/50'
                  } p-6`}
                >
                  <div className="flex items-start gap-4">
                    {!showArchived && (
                      <input
                        type="checkbox"
                        checked={selectedIds.has(cotacao.id)}
                        onChange={() => handleSelectOne(cotacao.id)}
                        className="w-5 h-5 mt-1 cursor-pointer"
                      />
                    )}

                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-lg font-bold text-white">
                              {cotacao.entrada.marca} <span className="text-orange-400">{cotacao.entrada.modelo}</span>
                            </h3>
                            {showArchived && (
                              <span className="px-2 py-1 bg-slate-700/50 text-slate-300 text-xs rounded-full border border-slate-600">
                                📦 Arquivada
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm mt-1">
                            <span className="px-3 py-1 rounded-full bg-white/10 text-slate-300">
                              {cotacao.entrada.ano_modelo}
                            </span>
                            <span className="text-slate-400">•</span>
                            <span className="text-slate-300">{cotacao.entrada.uf}</span>
                          </div>
                        </div>
                        <div className={`text-right ${
                          cotacao.resultado?.status === 'ok' ? 'text-emerald-400' : 'text-amber-400'
                        }`}>
                          <p className="text-xs uppercase tracking-widest font-semibold">Status</p>
                          <p className="text-lg font-bold">
                            {cotacao.resultado?.status === 'ok' ? '✓ Coberto' : '⚠ Fora'}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-sm">
                        <div className="bg-white/5 rounded-lg p-3">
                          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">FIPE</p>
                          <p className="text-orange-400 font-bold">
                            R$ {(cotacao.entrada.valor_fipe_centavos / 100).toFixed(2)}
                          </p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-3">
                          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Data</p>
                          <p className="text-blue-400 font-bold">
                            {new Date(cotacao.data_calculo).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-3">
                          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Usuário</p>
                          <p className="text-cyan-400 font-bold text-xs truncate" title={cotacao.email}>
                            {cotacao.email?.split('@')[0] || '-'}
                          </p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-3">
                          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Plano</p>
                          <p className="text-green-400 font-bold capitalize">
                            {cotacao.entrada?.plano_selecionado || cotacao.resultado?.plano_selecionado || '-'}
                          </p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-3">
                          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">#</p>
                          <p className="text-purple-400 font-bold">{cotacao.numero}</p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-3">
                          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Válida</p>
                          <p className="text-pink-400 font-bold">
                            {new Date(cotacao.valida_ate).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                      </div>

                      {/* Ações */}
                      {!showArchived && (
                        <div className="mt-4 pt-4 border-t border-slate-700/50 flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedCotacao(cotacao);
                              setShowEmailModal(true);
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition text-sm font-semibold"
                          >
                            <Mail size={16} />
                            Enviar Email
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Paginação */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-6 bg-slate-800/50 rounded-xl border border-slate-700">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="p-2 hover:bg-orange-500/20 text-orange-400 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-slate-300 font-semibold">
                  Página {currentPage} de {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 hover:bg-orange-500/20 text-orange-400 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>

      {/* Modal - RENDERIZADO FORA DA DIV PRINCIPAL */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-8 max-w-md shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-amber-500/20 rounded-full flex items-center justify-center">
                <span className="text-xl">⚠️</span>
              </div>
              <h3 className="text-white text-lg font-bold">Arquivar Cotações</h3>
            </div>
            <p className="text-slate-300 mb-6">
              Tem certeza que deseja arquivar {selectedIds.size} cotação(ões)? <br />
              <span className="text-sm text-slate-400">Esta ação é reversível.</span>
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmArchive}
                className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition font-semibold"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Envio de Email */}
      {selectedCotacao && (
        <EnviarPropostaModal
          isOpen={showEmailModal}
          onClose={() => {
            setShowEmailModal(false);
            setSelectedCotacao(null);
          }}
          cotacaoNumero={selectedCotacao.numero}
          marca={selectedCotacao.entrada?.marca || 'Veículo'}
        />
      )}
    </>
  );
}
