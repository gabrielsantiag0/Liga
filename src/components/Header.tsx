'use client';

import { LogOut, ArrowLeft, Bell } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { useState, useEffect } from 'react';
import NotificationPanel from './notifications/NotificationPanel';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  backHref?: string;
}

export default function Header({ title, subtitle = 'Sistema de Cotações Profissional', showBack = true, backHref = '/dashboard' }: HeaderProps) {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [notificacoes, setNotificacoes] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        setUserEmail(session.user.email || '');
        carregarNotificacoes();
      }
      setLoading(false);
    };
    getUser();
  }, []);

  const carregarNotificacoes = async () => {
    try {
      const res = await fetch('/api/notificacoes');
      const data = await res.json();
      if (data.success) {
        const naolidas = data.notificacoes?.filter((n: any) => !n.lida).length || 0;
        setNotificacoes(naolidas);
      }
    } catch (err) {
      console.error('[HEADER] Erro ao carregar notificações:', err);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const userInitial = userEmail ? userEmail.charAt(0).toUpperCase() : '?';

  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
        {/* Left: Back Button + Logo + Title */}
        <div className="flex items-center gap-4">
          {/* Back Button */}
          {showBack && (
            <button
              onClick={() => router.push(backHref)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-700"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          {/* Logo - Use SVG file */}
          <img
            src="/logo-liga.svg"
            alt="LIGA"
            className="h-10 flex-shrink-0"
          />

          <div className="hidden sm:block">
            <div className="flex items-baseline gap-2">
              <p className="text-lg font-bold text-slate-900">liga</p>
              <p className="text-xs text-orange-500 font-medium tracking-wide uppercase">{subtitle}</p>
            </div>
          </div>

          {title && (
            <div className="hidden lg:block border-l border-slate-200 pl-4 ml-2">
              <p className="text-sm font-semibold text-slate-700">{title}</p>
            </div>
          )}
        </div>

        {/* Right: User Info + Logout */}
        {!loading && (
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs text-orange-500 uppercase tracking-widest font-semibold">Usuário Logado</p>
              <p className="text-sm font-bold text-slate-900">{userEmail}</p>
            </div>

            {/* Notification Bell */}
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-700"
            >
              <Bell className="w-5 h-5" />
              {notificacoes > 0 && (
                <span className="absolute top-1 right-1 w-5 h-5 bg-orange-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {notificacoes}
                </span>
              )}
            </button>

            {/* Avatar */}
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold shadow-lg ring-2 ring-orange-400/30">
              {userInitial}
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="hidden sm:flex items-center gap-2 px-4 py-2 hover:bg-orange-50 border border-orange-200 rounded-lg transition-all text-orange-600 font-medium text-sm"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </button>
          </div>
        )}

        {/* Notification Panel */}
        <NotificationPanel isOpen={showNotifications} onClose={() => setShowNotifications(false)} />
      </div>
    </div>
  );
}
