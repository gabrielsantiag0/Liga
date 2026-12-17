'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { useRequireAuth } from '@/hooks/useAuth';
import {
  LogOut, TrendingUp, Users, Target, DollarSign,
  FileText, Menu, X, ArrowRight
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface VendedorStats {
  id: string;
  nome: string;
  email: string;
  total_negociacoes: number;
  vendas_concluidas: number;
  perdidas: number;
  taxa_sucesso: number;
  valor_total: number;
}

export default function DashboardGerente() {
  const { user: authUser, loading: authLoading } = useRequireAuth(['admin', 'gerente']);
  const [loading, setLoading] = useState(true);
  const [vendedores, setVendedores] = useState<VendedorStats[]>([]);
  const [graficoVendedores, setGraficoVendedores] = useState<any[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (authLoading) return;
    if (authUser) {
      fetchVendedoresStats();
    }
  }, [authUser, authLoading]);

  const fetchVendedoresStats = async () => {
    try {
      console.log('[GERENTE] Buscando dados dos vendedores...');

      // Buscar todos os usuários com perfil vendedor
      const { data: usuarios } = await supabase
        .from('usuarios')
        .select('id, nome, email, perfil')
        .eq('perfil', 'vendedor')
        .eq('ativo', true);

      if (!usuarios) {
        setLoading(false);
        return;
      }

      // Para cada vendedor, buscar suas negociações
      const statsPromises = usuarios.map(async (user: any) => {
        const { data: negociacoes } = await supabase
          .from('negociacoes')
          .select('*')
          .eq('usuario_id', user.id);

        if (!negociacoes) return null;

        const total = negociacoes.length;
        const vendas = negociacoes.filter((n: any) => n.etapa === 'venda').length;
        const perdidas = negociacoes.filter((n: any) => n.etapa === 'perdida').length;
        const taxa = total > 0 ? Math.round((vendas / total) * 100) : 0;

        // Calcular valor total (aproximado baseado no FIPE)
        let valorTotal = 0;
        negociacoes.forEach((n: any) => {
          if (n.entrada?.valor_fipe_centavos) {
            valorTotal += n.entrada.valor_fipe_centavos / 100;
          }
        });

        return {
          id: user.id,
          nome: user.nome,
          email: user.email,
          total_negociacoes: total,
          vendas_concluidas: vendas,
          perdidas: perdidas,
          taxa_sucesso: taxa,
          valor_total: valorTotal,
        };
      });

      const stats = (await Promise.all(statsPromises)).filter(Boolean) as VendedorStats[];

      console.log('[GERENTE] ✅ Stats carregadas:', stats);
      setVendedores(stats);

      // Preparar dados para gráfico
      const graficoData = stats.map(v => ({
        nome: v.nome.split(' ')[0],
        negociacoes: v.total_negociacoes,
        vendas: v.vendas_concluidas,
        perdidas: v.perdidas,
      }));

      setGraficoVendedores(graficoData);
      setLoading(false);
    } catch (error) {
      console.error('[GERENTE] ❌ Erro:', error);
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (authLoading || loading) {
    return <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="text-white text-xl">Carregando...</div>
    </div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-orange-500 bg-clip-text text-transparent">
            📊 Dashboard de Gerente
          </h1>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 transition"
          >
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Resumo Geral */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl border border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-2">Total de Vendedores</p>
                <p className="text-3xl font-bold text-white">{vendedores.length}</p>
              </div>
              <Users size={40} className="text-orange-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl border border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-2">Total de Negociações</p>
                <p className="text-3xl font-bold text-white">
                  {vendedores.reduce((sum, v) => sum + v.total_negociacoes, 0)}
                </p>
              </div>
              <Target size={40} className="text-blue-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl border border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-2">Vendas Concluídas</p>
                <p className="text-3xl font-bold text-white">
                  {vendedores.reduce((sum, v) => sum + v.vendas_concluidas, 0)}
                </p>
              </div>
              <TrendingUp size={40} className="text-green-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl border border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-2">Taxa Média</p>
                <p className="text-3xl font-bold text-white">
                  {vendedores.length > 0
                    ? Math.round(vendedores.reduce((sum, v) => sum + v.taxa_sucesso, 0) / vendedores.length)
                    : 0}%
                </p>
              </div>
              <DollarSign size={40} className="text-yellow-400" />
            </div>
          </div>
        </div>

        {/* Gráfico de Vendedores */}
        {graficoVendedores.length > 0 && (
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl border border-slate-700 p-6 mb-8">
            <h2 className="text-xl font-bold text-white mb-6">📈 Performance por Vendedor</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={graficoVendedores}>
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                <XAxis dataKey="nome" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Legend />
                <Bar dataKey="negociacoes" fill="#3b82f6" name="Negociações" radius={[8, 8, 0, 0]} />
                <Bar dataKey="vendas" fill="#10b981" name="Vendas" radius={[8, 8, 0, 0]} />
                <Bar dataKey="perdidas" fill="#ef4444" name="Perdidas" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Tabela de Vendedores */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl border border-slate-700 p-6 overflow-x-auto">
          <h2 className="text-xl font-bold text-white mb-6">👥 Detalhes dos Vendedores</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300 font-semibold">Vendedor</th>
                <th className="text-center py-3 px-4 text-slate-300 font-semibold">Negociações</th>
                <th className="text-center py-3 px-4 text-slate-300 font-semibold">Vendas</th>
                <th className="text-center py-3 px-4 text-slate-300 font-semibold">Perdidas</th>
                <th className="text-center py-3 px-4 text-slate-300 font-semibold">Taxa Sucesso</th>
                <th className="text-center py-3 px-4 text-slate-300 font-semibold">Valor Total</th>
                <th className="text-center py-3 px-4 text-slate-300 font-semibold">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {vendedores.map((vendedor) => (
                <tr key={vendedor.id} className="hover:bg-slate-700/30 transition">
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-semibold text-white">{vendedor.nome}</p>
                      <p className="text-xs text-slate-400">{vendedor.email}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center text-white font-semibold">{vendedor.total_negociacoes}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="bg-green-500/20 text-green-300 px-3 py-1 rounded-full text-sm font-semibold">
                      {vendedor.vendas_concluidas}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="bg-red-500/20 text-red-300 px-3 py-1 rounded-full text-sm font-semibold">
                      {vendedor.perdidas}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm font-semibold">
                      {vendedor.taxa_sucesso}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center text-white font-semibold">
                    R$ {(vendedor.valor_total).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => router.push(`/negociacoes?vendedor=${vendedor.id}`)}
                      className="text-orange-400 hover:text-orange-300 transition flex items-center justify-center gap-1"
                    >
                      <ArrowRight size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Voltar */}
        <div className="mt-8 text-center">
          <button
            onClick={() => router.push('/dashboard')}
            className="px-6 py-3 rounded-lg bg-orange-500/20 text-orange-300 hover:bg-orange-500/30 transition font-semibold"
          >
            ← Voltar ao Dashboard
          </button>
        </div>
      </main>
    </div>
  );
}
