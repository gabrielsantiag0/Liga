'use client';

import { useEffect, useState } from 'react';
import { X, Bell, Mail, AlertCircle, CheckCircle } from 'lucide-react';

interface Notificacao {
  id: string;
  tipo: 'cotacao' | 'validade' | 'email';
  titulo: string;
  mensagem: string;
  lida: boolean;
  criadoEm: string;
}

export default function NotificationPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    if (isOpen) {
      carregarNotificacoes();
    }
  }, [isOpen]);

  const carregarNotificacoes = async () => {
    setCarregando(true);
    try {
      const res = await fetch('/api/notificacoes');
      const data = await res.json();
      if (data.success) {
        setNotificacoes(data.notificacoes || []);
      }
    } catch (err) {
      console.error('[NOTIF] Erro ao carregar:', err);
    }
    setCarregando(false);
  };

  const marcarComoLida = async (id: string) => {
    try {
      await fetch('/api/notificacoes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificacaoId: id })
      });
      setNotificacoes(prev => prev.map(n => n.id === id ? { ...n, lida: true } : n));
    } catch (err) {
      console.error('[NOTIF] Erro ao marcar como lida:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay Mobile */}
      <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={onClose} />

      {/* Overlay Desktop - Click outside */}
      <div className="hidden md:fixed inset-0 z-40" onClick={onClose} />

      {/* Panel */}
      <div className="fixed md:absolute right-0 top-16 md:right-0 md:top-full w-full md:w-80 bg-white shadow-xl rounded-none md:rounded-lg z-50 md:border md:border-slate-200 md:mt-2 overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-orange-500" />
            <h2 className="font-bold">Notificações</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto h-[calc(100vh-60px)] md:h-96">
          {carregando ? (
            <div className="p-4 text-center text-gray-500">Carregando...</div>
          ) : notificacoes.length === 0 ? (
            <div className="p-4 text-center text-gray-500">Nenhuma notificação</div>
          ) : (
            <div className="divide-y">
              {notificacoes.map(notif => (
                <div
                  key={notif.id}
                  className={`p-4 cursor-pointer hover:bg-gray-50 ${notif.lida ? 'opacity-60' : 'bg-orange-50'}`}
                  onClick={() => marcarComoLida(notif.id)}
                >
                  <div className="flex gap-3">
                    {notif.tipo === 'cotacao' && <Mail className="w-5 h-5 text-blue-500 flex-shrink-0 mt-1" />}
                    {notif.tipo === 'validade' && <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-1" />}
                    {notif.tipo === 'email' && <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />}
                    
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{notif.titulo}</p>
                      <p className="text-xs text-gray-600 mt-1">{notif.mensagem}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(notif.criadoEm).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
