'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    router.push('/login');
  };

  const isActive = (path: string) => pathname === path;

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-2xl font-bold">LIGA</h1>
          <p className="text-gray-400 text-sm">Proteção Veicular</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Link
            href="/dashboard"
            className={`block px-4 py-3 rounded-lg transition ${
              isActive('/dashboard')
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800'
            }`}
          >
            🏠 Dashboard
          </Link>

          <Link
            href="/dashboard/nova-negociacao"
            className={`block px-4 py-3 rounded-lg transition ${
              isActive('/dashboard/nova-negociacao')
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800'
            }`}
          >
            ➕ Nova Negociação
          </Link>

          <Link
            href="/dashboard/cotacoes"
            className={`block px-4 py-3 rounded-lg transition ${
              isActive('/dashboard/cotacoes')
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800'
            }`}
          >
            📋 Cotações
          </Link>

          <Link
            href="/dashboard/funil"
            className={`block px-4 py-3 rounded-lg transition ${
              isActive('/dashboard/funil')
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800'
            }`}
          >
            🎯 Funil
          </Link>
        </nav>

        <div className="p-4 border-t border-gray-800">
          <button
            onClick={handleLogout}
            disabled={loading}
            className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Saindo...' : 'Sair'}
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white border-b border-gray-200 shadow-sm h-16 flex items-center px-8">
          <h2 className="text-xl font-semibold text-gray-800">Sistema de Cotações</h2>
        </div>

        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
