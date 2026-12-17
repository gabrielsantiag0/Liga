'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { useRequireAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import {
  LogOut,
  TrendingUp,
  DollarSign,
  TrendingDown,
  BarChart3,
  FileText,
  Settings,
  Phone,
  Mail,
  Briefcase,
  CheckCircle2,
  User,
  Menu,
  X,
  Plus,
  History,
  Bell,
  Trash2
} from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import ValidadeWarningModal from '@/components/notifications/ValidadeWarningModal';

export default function DashboardPage() {
  const { user: authUser, loading: authLoading } = useRequireAuth(['admin', 'gerente', 'vendedor']);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState('vendedor');
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  const [stats, setStats] = useState({
    negociações: 0,
    vendas: 0,
    perdidas: 0,
    hojeCount: 0,
    cotações_recentes: [] as any[],
  });

  const [paginaDash, setPaginaDash] = useState(1);
  const ITENS_POR_PAGINA = 5;
  const [showValidadeWarning, setShowValidadeWarning] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificacoesNaoLidas, setNotificacoesNaoLidas] = useState(0);
  const [notificacoes, setNotificacoes] = useState<any[]>([]);

  useEffect(() => {
    if (authLoading) return;

    if (authUser) {
      setUser({ id: authUser.id, email: authUser.email });
      setProfile(authUser.role || 'vendedor');
      setLoading(false);

      // Buscar dados de cotações
      fetchStats();

      // Verificar cotações vencendo
      verificarValidadeQuotations();

      // Carregar notificações
      carregarNotificacoes();
    }
  }, [authUser, authLoading]);

  const verificarValidadeQuotations = async () => {
    try {
      const res = await fetch('/api/cotacoes/vencendo');
      const data = await res.json();
      if (data.success && data.cotacoes && data.cotacoes.length > 0) {
        setShowValidadeWarning(true);
      }
    } catch (err) {
      console.error('[DASHBOARD] Erro ao verificar validade:', err);
    }
  };

  const carregarNotificacoes = async () => {
    try {
      const res = await fetch('/api/notificacoes');
      const data = await res.json();
      if (data.success && data.notificacoes) {
        setNotificacoes(data.notificacoes);
        const naolidas = data.notificacoes.filter((n: any) => !n.lida).length;
        setNotificacoesNaoLidas(naolidas);
      }
    } catch (err) {
      console.error('[DASHBOARD] Erro ao carregar notificações:', err);
    }
  };

  const deletarNotificacao = async (id: string) => {
    try {
      await fetch('/api/notificacoes', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificacaoId: id })
      });
      setNotificacoes(prev => prev.filter(n => n.id !== id));
      const naolidas = notificacoes.filter(n => n.id !== id && !n.lida).length;
      setNotificacoesNaoLidas(naolidas);
    } catch (err) {
      console.error('[DASHBOARD] Erro ao deletar notificação:', err);
    }
  };

  const limparTodas = async () => {
    try {
      await Promise.all(notificacoes.map(n => deletarNotificacao(n.id)));
    } catch (err) {
      console.error('[DASHBOARD] Erro ao limpar todas:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const { data } = await supabase
        .from('cotacoes')
        .select('*')
        .is('arquivada', false)
        .order('data_calculo', { ascending: false });

      if (data) {
        const hoje = new Date().toLocaleDateString('pt-BR');
        const hojeCount = data.filter(c =>
          new Date(c.data_calculo).toLocaleDateString('pt-BR') === hoje
        ).length;

        const foraDaTabelaCount = data.filter(c =>
          c.resultado?.status !== 'ok'
        ).length;

        setStats({
          negociações: data.length,
          vendas: data.length,
          perdidas: foraDaTabelaCount,
          hojeCount,
          cotações_recentes: data.slice(0, 10),
        });
      }
    } catch (error) {
      console.error('[DASHBOARD] Erro ao buscar stats:', error);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  // Permissões por perfil
  const canViewAction = (action: string): boolean => {
    const permissions: Record<string, string[]> = {
      vendedor: ['nova_cotacao', 'historico', 'suporte'],
      gerente: ['historico', 'relatorios', 'suporte'],
      admin: ['nova_cotacao', 'historico', 'relatorios', 'configuracoes', 'suporte'],
    };

    const userPermissions = permissions[profile] || [];
    return userPermissions.includes(action);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-slate-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="/logo-liga.svg" alt="LIGA" className="h-10" />
              <div className="hidden sm:block">
                <p className="text-xs text-slate-500">Sistema de Cotações Profissional</p>
              </div>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-6">
              <div className="text-right">
                <p className="text-xs text-slate-500 uppercase tracking-wide">Usuário Logado</p>
                <p className="text-sm font-semibold text-slate-900">{user?.email}</p>
              </div>
              <div className="flex items-center gap-4">
                {/* Notification Bell Container */}
                <div className="relative">
                  {/* Overlay - Click outside to close */}
                  {showNotifications && (
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowNotifications(false)}
                    />
                  )}

                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className={`p-2 hover:bg-slate-100 rounded-lg transition-colors ${
                      notificacoesNaoLidas > 0 ? 'text-red-500' : 'text-slate-700'
                    }`}
                    title="Notificações"
                  >
                    <Bell className="w-5 h-5" />
                    {notificacoesNaoLidas > 0 && (
                      <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                        {notificacoesNaoLidas}
                      </span>
                    )}
                  </button>

                  {/* Notification Panel - Desktop Only */}
                  {showNotifications && (
                    <div className="absolute right-0 top-full w-80 bg-white shadow-xl rounded-lg border border-slate-200 mt-2 overflow-hidden z-50 max-h-96 flex flex-col">
                      <div className="flex items-center justify-between p-4 border-b bg-slate-50">
                        <div className="flex items-center gap-2">
                          <Bell className="w-5 h-5 text-red-500" />
                          <h3 className="font-bold text-sm">Notificações</h3>
                          {notificacoes.length > 0 && (
                            <span className="text-xs bg-red-500 text-white px-2 py-1 rounded">
                              {notificacoes.length}
                            </span>
                          )}
                        </div>
                        {notificacoes.length > 0 && (
                          <button
                            onClick={limparTodas}
                            className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-700"
                            title="Limpar todas"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="overflow-y-auto flex-1 max-h-80">
                        {notificacoes.length === 0 ? (
                          <div className="p-4 text-center text-slate-500 text-xs">
                            Nenhuma notificação ainda
                          </div>
                        ) : (
                          <div className="divide-y">
                            {notificacoes.map(notif => (
                              <div key={notif.id} className={`p-3 hover:bg-slate-50 flex gap-2 ${notif.lida ? 'opacity-60' : 'bg-orange-50'}`}>
                                <div className="flex-1 text-xs">
                                  <p className="font-semibold text-slate-900">{notif.titulo}</p>
                                  <p className="text-slate-600 mt-1">{notif.mensagem}</p>
                                  <p className="text-slate-400 mt-1">
                                    {new Date(notif.criado_em).toLocaleDateString('pt-BR')}
                                  </p>
                                </div>
                                <button
                                  onClick={() => deletarNotificacao(notif.id)}
                                  className="p-1 hover:bg-red-100 rounded text-slate-400 hover:text-red-500 flex-shrink-0"
                                  title="Deletar"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  href="/perfil"
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 hover:from-orange-500 hover:to-orange-700 flex items-center justify-center text-white shadow-md transition-all hover:scale-110 cursor-pointer"
                  title="Clique para editar perfil"
                >
                  <User size={20} />
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-all duration-200 text-sm flex items-center gap-2"
                >
                  <LogOut size={16} />
                  Sair
                </button>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center gap-3">
              <Link
                href="/perfil"
                onClick={() => setMenuOpen(false)}
                className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 hover:from-orange-500 hover:to-orange-700 flex items-center justify-center text-white transition-all hover:scale-110 cursor-pointer"
                title="Clique para editar perfil"
              >
                <User size={20} />
              </Link>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-900"
              >
                {menuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {menuOpen && (
            <div className="md:hidden mt-4 pt-4 border-t border-slate-200 space-y-2">
              {/* User Info */}
              <div className="px-2 py-3 border-b border-slate-200">
                <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Usuário Logado</p>
                <p className="font-semibold text-slate-900">{user?.email}</p>
              </div>

              {/* Quick Actions */}
              {canViewAction('nova_cotacao') && (
                <button
                  onClick={() => {
                    router.push('/cotacao');
                    setMenuOpen(false);
                  }}
                  className="w-full px-4 py-3 text-left hover:bg-orange-50 text-slate-900 font-medium rounded-lg transition-colors flex items-center gap-3"
                >
                  <Plus size={18} className="text-orange-500" />
                  Nova Cotação
                </button>
              )}

              {canViewAction('historico') && (
                <button
                  onClick={() => {
                    router.push('/historico');
                    setMenuOpen(false);
                  }}
                  className="w-full px-4 py-3 text-left hover:bg-blue-50 text-slate-900 font-medium rounded-lg transition-colors flex items-center gap-3"
                >
                  <History size={18} className="text-blue-500" />
                  Histórico
                </button>
              )}

              {canViewAction('suporte') && (
                <button
                  onClick={() => {
                    // TODO: implementar suporte
                    setMenuOpen(false);
                  }}
                  className="w-full px-4 py-3 text-left hover:bg-green-50 text-slate-900 font-medium rounded-lg transition-colors flex items-center gap-3"
                >
                  <Phone size={18} className="text-green-500" />
                  Suporte
                </button>
              )}

              {/* Logout */}
              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-3 mt-2 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
              >
                <LogOut size={16} />
                Sair
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Card 1 - Negociações */}
          <div className="group bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-xl border border-orange-400 hover:shadow-2xl transition-all duration-300 p-7">
            <div className="flex items-center justify-between mb-4 relative z-10">
              <p className="text-sm font-semibold text-white/90 uppercase tracking-wider">Negociações</p>
              <div className="bg-white/20 backdrop-blur rounded-xl p-3 group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold text-white relative z-10">{stats.negociações}</p>
            <p className="text-xs text-white/70 mt-2 relative z-10">Total de cotações</p>
          </div>

          {/* Card 2 - Vendas */}
          <div className="group bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl shadow-xl border border-emerald-400 hover:shadow-2xl transition-all duration-300 p-7">
            <div className="flex items-center justify-between mb-4 relative z-10">
              <p className="text-sm font-semibold text-white/90 uppercase tracking-wider">Taxa Média</p>
              <div className="bg-white/20 backdrop-blur rounded-xl p-3 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold text-white relative z-10">
              {stats.negociações > 0
                ? Math.round(((stats.negociações - stats.perdidas) / stats.negociações) * 100) + '%'
                : '0%'
              }
            </p>
            <p className="text-xs text-white/70 mt-2 relative z-10">Cotações válidas</p>
          </div>

          {/* Card 3 - Fora da Tabela */}
          <div className="group bg-gradient-to-br from-rose-500 to-rose-600 rounded-2xl shadow-xl border border-rose-400 hover:shadow-2xl transition-all duration-300 p-7">
            <div className="flex items-center justify-between mb-4 relative z-10">
              <p className="text-sm font-semibold text-white/90 uppercase tracking-wider">Fora Tabela</p>
              <div className="bg-white/20 backdrop-blur rounded-xl p-3 group-hover:scale-110 transition-transform">
                <TrendingDown className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold text-white relative z-10">{stats.perdidas}</p>
            <p className="text-xs text-white/70 mt-2 relative z-10">Acima do teto</p>
          </div>

          {/* Card 4 - Cotações Hoje */}
          <div className="group bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-xl border border-blue-400 hover:shadow-2xl transition-all duration-300 p-7">
            <div className="flex items-center justify-between mb-4 relative z-10">
              <p className="text-sm font-semibold text-white/90 uppercase tracking-wider">Hoje</p>
              <div className="bg-white/20 backdrop-blur rounded-xl p-3 group-hover:scale-110 transition-transform">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold text-white relative z-10">{stats.hojeCount}</p>
            <p className="text-xs text-white/70 mt-2 relative z-10">Cotações realizadas</p>
          </div>
        </div>

        {/* Main Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Account Info */}
          <div className="lg:col-span-2 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-8">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                {user?.email?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Bem-vindo, <span className="text-orange-400">{user?.email?.split('@')[0]}</span>!
                </h2>
                <p className="text-slate-400 text-sm">Sua conta está ativa e pronta para usar</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-5 bg-orange-500/10 backdrop-blur rounded-xl border border-orange-500/30 hover:border-orange-500/50 transition">
                <div>
                  <span className="text-xs text-orange-400 uppercase font-semibold">Email</span>
                  <p className="text-white font-medium mt-1">{user?.email}</p>
                </div>
                <Mail className="w-6 h-6 text-orange-500" />
              </div>
              <div className="flex items-center justify-between p-5 bg-emerald-500/10 backdrop-blur rounded-xl border border-emerald-500/30 hover:border-emerald-500/50 transition">
                <div>
                  <span className="text-xs text-emerald-400 uppercase font-semibold">Perfil</span>
                  <p className="text-white font-medium mt-1 capitalize">{profile}</p>
                </div>
                <Briefcase className="w-6 h-6 text-emerald-500" />
              </div>
              <div className="flex items-center justify-between p-5 bg-blue-500/10 backdrop-blur rounded-xl border border-blue-500/30 hover:border-blue-500/50 transition">
                <div>
                  <span className="text-xs text-blue-400 uppercase font-semibold">Status</span>
                  <p className="text-white font-medium mt-1">Ativo e Verificado</p>
                </div>
                <div className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-blue-500/20 text-blue-200 gap-1 border border-blue-500/30">
                  <CheckCircle2 className="w-4 h-4" />
                  Ativo
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-8">
            <h2 className="text-xl font-bold text-white mb-8">Ações Rápidas</h2>
            <div className="space-y-4">
              {canViewAction('nova_cotacao') && (
                <button
                  onClick={() => router.push('/cotacao')}
                  className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-orange-500/50 hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  <TrendingUp className="w-5 h-5" />
                  Nova Cotação
                </button>
              )}
              {canViewAction('historico') && (
                <button
                  onClick={() => router.push('/historico')}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 border border-slate-600"
                >
                  <History className="w-5 h-5" />
                  Histórico de Cotações
                </button>
              )}
              {canViewAction('negociacoes') && (
                <button
                  onClick={() => router.push('/negociacoes')}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 border border-teal-500"
                >
                  <Briefcase className="w-5 h-5" />
                  Negociações
                </button>
              )}
              {canViewAction('relatorios') && (
                <>
                  <button
                    onClick={() => router.push('/relatorios')}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 border border-purple-500"
                  >
                    <BarChart3 className="w-5 h-5" />
                    Ver Relatórios
                  </button>
                  <button
                    onClick={() => router.push('/funil')}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 border border-indigo-500"
                  >
                    <TrendingDown className="w-5 h-5" />
                    Funil de Vendas
                  </button>
                </>
              )}
              {canViewAction('configuracoes') && (
                <button
                  onClick={() => router.push('/admin')}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 border border-red-500"
                >
                  <Settings className="w-5 h-5" />
                  Painel Admin
                </button>
              )}
              {canViewAction('suporte') && (
                <button className="w-full bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 font-semibold py-3 rounded-xl transition-all duration-300 border border-blue-500/50 flex items-center justify-center gap-2">
                  <Phone className="w-5 h-5" />
                  Suporte
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Negociações Recentes */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">🤝 Negociações Recentes</h2>
            <button
              onClick={() => router.push('/negociacoes')}
              className="text-orange-400 hover:text-orange-300 font-semibold text-sm transition"
            >
              Ver Todas →
            </button>
          </div>
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-6">
            {stats.cotações_recentes && stats.cotações_recentes.length > 0 ? (
              <div className="space-y-3">
                {stats.cotações_recentes.slice(0, 5).map((cot: any, idx: number) => {
                  // Buscar status da negociação
                  const negStatus = cot.resultado?.status || 'em_negociacao';
                  const getStatusColor = (status: string) => {
                    switch(status) {
                      case 'ok': return 'bg-green-500/20 text-green-300 border-green-500/50';
                      case 'fora': return 'bg-red-500/20 text-red-300 border-red-500/50';
                      default: return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50';
                    }
                  };

                  const getStatusLabel = (status: string) => {
                    switch(status) {
                      case 'ok': return '✅ Coberto';
                      case 'fora': return '❌ Fora';
                      default: return '⏳ Pendente';
                    }
                  };

                  return (
                    <div key={idx} className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg border border-slate-600 hover:border-orange-500/50 transition">
                      <div className="flex-1">
                        <p className="font-semibold text-white">{cot.entrada?.marca} {cot.entrada?.modelo}</p>
                        <p className="text-sm text-slate-400">{new Date(cot.data_calculo).toLocaleDateString('pt-BR')}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(negStatus)}`}>
                        {getStatusLabel(negStatus)}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-slate-400 text-center py-8">Nenhuma negociação recente</p>
            )}
          </div>
        </div>

        {/* Analytics Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-white mb-6">📈 Analytics</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Status Distribution */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-8">
              <h3 className="text-lg font-semibold text-white mb-6">Cotações por Status</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={[
                  { name: 'Válidas', value: stats.negociações - stats.perdidas, fill: '#10b981' },
                  { name: 'Fora Tabela', value: stats.perdidas, fill: '#ef4444' }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px', color: '#f1f5f9' }} />
                  <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]}>
                    {[{ fill: '#10b981' }, { fill: '#ef4444' }].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Top 5 Brands */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-8">
              <h3 className="text-lg font-semibold text-white mb-6">Top 5 Marcas</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={Array.from(
                  stats.cotações_recentes.reduce((acc, cot) => {
                    const marca = cot.entrada.marca;
                    acc.set(marca, (acc.get(marca) || 0) + 1);
                    return acc;
                  }, new Map())
                ).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([marca, count]) => ({ marca, count }))}
                layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis type="number" stroke="#94a3b8" />
                  <YAxis dataKey="marca" type="category" stroke="#94a3b8" width={100} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px', color: '#f1f5f9' }} />
                  <Bar dataKey="count" fill="#f59e0b" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Cotações Recentes */}
        <div className="mt-12 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">📊 Cotações Recentes</h2>
            {canViewAction('historico') && (
              <button
                onClick={() => {
                  router.push('/historico');
                  console.log('[DASHBOARD] Navegando para histórico');
                }}
                className="text-orange-400 hover:text-orange-300 font-medium transition text-sm flex items-center gap-1"
              >
                Ver Histórico Completo →
              </button>
            )}
          </div>

          {stats.cotações_recentes.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left py-3 px-4 text-slate-400 font-semibold">#</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-semibold">Usuário</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-semibold">Marca</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-semibold">Modelo</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-semibold">Valor FIPE</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-semibold">Data / Hora</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-semibold">Arquivo</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.cotações_recentes
                    .slice((paginaDash - 1) * ITENS_POR_PAGINA, paginaDash * ITENS_POR_PAGINA)
                    .map((cot) => {
                      const data = new Date(cot.data_calculo);
                      const dataFormatada = data.toLocaleDateString('pt-BR');
                      const horaFormatada = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

                    return (
                      <tr key={cot.id} className="border-b border-slate-700 hover:bg-slate-700/50 transition">
                        <td className="py-3 px-4 text-white font-semibold">#{cot.numero}</td>
                        <td className="py-3 px-4 text-slate-200 text-sm">{cot.email || 'Sistema'}</td>
                        <td className="py-3 px-4 text-slate-200">{cot.entrada.marca}</td>
                        <td className="py-3 px-4 text-slate-300 text-sm">{cot.entrada.modelo.substring(0, 25)}</td>
                        <td className="py-3 px-4 text-orange-400 font-semibold">
                          R$ {(cot.entrada.valor_fipe_centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-3 px-4 text-slate-400 text-sm">
                          {dataFormatada} <br /> <span className="text-xs text-slate-500">{horaFormatada}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                            cot.arquivada
                              ? 'bg-slate-700/50 text-slate-300 border border-slate-600'
                              : 'bg-blue-500/20 text-blue-200 border border-blue-500/30'
                          }`}>
                            {cot.arquivada ? '📦 Arquivada' : '✓ Ativa'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                            cot.resultado.status === 'ok'
                              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30'
                              : 'bg-orange-500/20 text-orange-200 border border-orange-500/30'
                          }`}>
                            {cot.resultado.status === 'ok' ? '✓ Válida' : '⚠️ Acima Teto'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Paginação */}
              {stats.cotações_recentes.length > ITENS_POR_PAGINA && (
                <div className="flex items-center justify-between mt-6 px-4 py-3 bg-slate-700/30 rounded-b-lg border-t border-slate-700">
                  <div className="text-sm text-slate-400">
                    Página {paginaDash} de {Math.ceil(stats.cotações_recentes.length / ITENS_POR_PAGINA)}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPaginaDash(Math.max(1, paginaDash - 1))}
                      disabled={paginaDash === 1}
                      className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      ← Anterior
                    </button>
                    <button
                      onClick={() => setPaginaDash(Math.min(Math.ceil(stats.cotações_recentes.length / ITENS_POR_PAGINA), paginaDash + 1))}
                      disabled={paginaDash === Math.ceil(stats.cotações_recentes.length / ITENS_POR_PAGINA)}
                      className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Próximo →
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-slate-400 text-sm">Nenhuma cotação realizada ainda.</p>
              {canViewAction('nova_cotacao') && (
                <button
                  onClick={() => router.push('/cotacao')}
                  className="mt-4 px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg transition"
                >
                  + Nova Cotação
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal de Aviso de Validade */}
      <ValidadeWarningModal isOpen={showValidadeWarning} onClose={() => setShowValidadeWarning(false)} />
    </div>
  );
}
