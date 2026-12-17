'use client';

import { ArrowLeft, User, LogOut, Menu, X, Home as HomeIcon, Settings, Info, Bell } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';

interface PageHeaderProps {
  title: string;
  userEmail?: string;
  userRole?: string;
  showBack?: boolean;
}

export default function PageHeader({ title, userEmail, userRole }: PageHeaderProps) {
  const today = new Date().toLocaleDateString('pt-BR');
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificacoesNaoLidas, setNotificacoesNaoLidas] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    carregarNotificacoes();
  }, []);

  const carregarNotificacoes = async () => {
    try {
      const res = await fetch('/api/notificacoes');
      const data = await res.json();
      if (data.success && data.notificacoes) {
        const naolidas = data.notificacoes.filter((n: any) => !n.lida).length;
        setNotificacoesNaoLidas(naolidas);
      }
    } catch (err) {
      console.error('[HEADER] Erro ao carregar notificações:', err);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <div className="bg-white border-b border-slate-200 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-slate-100 rounded-lg transition text-slate-700"
              title="Voltar"
            >
              <ArrowLeft size={20} />
            </button>
            <img src="/logo-liga.svg" alt="LIGA" className="h-10" />
            <div className="hidden sm:block">
              <p className="text-xs text-slate-500">Sistema de Cotações</p>
              <p className="text-sm font-semibold text-slate-900">{title}</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <div className="text-right">
              <p className="text-xs text-slate-500 uppercase tracking-wide">Usuário Logado</p>
              <p className="text-sm font-semibold text-slate-900">{userEmail || 'Usuário'}</p>
            </div>
            <Link
              href="/dashboard"
              className="p-2 hover:bg-slate-100 rounded-lg transition text-slate-700"
              title="Ir para Dashboard"
            >
              <HomeIcon size={20} />
            </Link>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2 hover:bg-slate-100 rounded-lg transition ${
                  notificacoesNaoLidas > 0 ? 'text-red-500' : 'text-slate-700'
                }`}
                title="Notificações"
              >
                <Bell size={20} />
                {notificacoesNaoLidas > 0 && (
                  <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {notificacoesNaoLidas}
                  </span>
                )}
              </button>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/perfil"
                className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 hover:from-orange-500 hover:to-orange-700 flex items-center justify-center text-white shadow-md transition-all hover:scale-110 cursor-pointer pointer-events-auto"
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

          <div className="md:hidden flex items-center gap-3">
            <Link
              href="/perfil"
              onClick={() => setMenuOpen(false)}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 hover:from-orange-500 hover:to-orange-700 flex items-center justify-center text-white transition-all hover:scale-110 cursor-pointer pointer-events-auto"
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

        {menuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-slate-200 pt-4">
            {/* Profile Card */}
            <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg p-4 mb-4 border border-orange-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold">
                  {userEmail?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="flex-1">
                  <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Usuário Logado</p>
                  <p className="text-sm font-bold text-slate-900">{userEmail || 'Usuário'}</p>
                  {userRole && (
                    <p className="text-xs text-orange-600 font-semibold capitalize mt-1">
                      {userRole === 'admin' ? '👨‍💼 Administrador' : userRole === 'gerente' ? '📋 Gerente' : '📊 Vendedor'}
                    </p>
                  )}
                </div>
              </div>

              {/* Info Row */}
              <div className="text-xs text-slate-600 mb-3 pb-3 border-b border-orange-100 space-y-1">
                <p>📅 <span className="font-semibold">{today}</span></p>
                <p>📦 <span className="font-semibold">v1.0.0</span></p>
              </div>

              <button
                onClick={() => {
                  router.push('/dashboard');
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 text-sm font-medium rounded-lg transition flex items-center justify-center gap-2 border border-orange-200"
              >
                <User size={16} />
                Editar Perfil
              </button>
            </div>

            {/* Menu Options */}
            <div className="space-y-2 mb-4">
              <button
                onClick={() => {
                  router.push('/perfil');
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-3 text-left text-orange-600 hover:bg-orange-50 rounded-lg transition flex items-center gap-3 font-bold border-l-4 border-orange-500"
              >
                <User size={18} />
                Editar Perfil
              </button>
              <button
                onClick={() => {
                  router.push('/dashboard');
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-3 text-left text-slate-700 hover:bg-slate-100 rounded-lg transition flex items-center gap-3 font-medium"
              >
                <HomeIcon size={18} />
                Dashboard
              </button>
              <button
                onClick={() => {
                  router.push('/admin');
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-3 text-left text-slate-700 hover:bg-slate-100 rounded-lg transition flex items-center gap-3 font-medium"
              >
                <Settings size={18} />
                Configurações
              </button>
            </div>

            {/* Logout Button */}
            <button
              onClick={() => {
                handleLogout();
                setMenuOpen(false);
              }}
              className="w-full px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
            >
              <LogOut size={16} />
              Sair
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
