'use client';

import { Mail, X } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface EnviarPropostaModalProps {
  isOpen: boolean;
  onClose: () => void;
  cotacaoNumero: number;
  marca: string;
  email?: string;
  onSuccess?: () => void;
}

export default function EnviarPropostaModal({
  isOpen,
  onClose,
  cotacaoNumero,
  marca,
  email: initialEmail,
  onSuccess
}: EnviarPropostaModalProps) {
  const [email, setEmail] = useState(initialEmail || '');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!email.trim()) {
      toast.error('Digite um email');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/email/send-proposta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proposta_id: cotacaoNumero,
          email_destinatario: email
        })
      });

      const data = await res.json();

      if (data.success) {
        toast.success('Proposta enviada com sucesso!');
        setEmail('');
        onClose();
        onSuccess?.();
      } else {
        toast.error(data.error || 'Erro ao enviar email');
      }
    } catch (err) {
      console.error('Erro:', err);
      toast.error('Erro ao enviar proposta');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-xl shadow-2xl max-w-md w-full p-8 border border-slate-700/50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-3 rounded-lg">
              <Mail size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Enviar Proposta</h2>
              <p className="text-sm text-slate-400">Por email</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition"
          >
            <X size={24} />
          </button>
        </div>

        {/* Descrição */}
        <p className="text-slate-300 text-sm mb-6">
          Envie essa proposta para o email do cliente. Ele receberá um link para visualizar os detalhes da cotação.
        </p>

        {/* Input */}
        <div className="mb-6">
          <label className="text-sm font-semibold text-slate-300 uppercase tracking-wide mb-2 block">
            Email do Cliente
          </label>
          <input
            type="email"
            placeholder="cliente@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
          />
        </div>

        {/* Informação da Proposta */}
        <div className="bg-slate-700/30 rounded-lg p-4 mb-6 border border-slate-600/50">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400">Proposta:</span>
            <span className="font-bold text-orange-400">#{cotacaoNumero}</span>
          </div>
          <div className="flex items-center justify-between text-sm mt-2">
            <span className="text-slate-400">Veículo:</span>
            <span className="font-semibold text-white">{marca}</span>
          </div>
        </div>

        {/* Botões */}
        <div className="flex gap-3">
          <button
            onClick={handleSend}
            disabled={loading || !email.trim()}
            className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold transition duration-200 flex items-center justify-center gap-2 shadow-lg"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Enviando...
              </>
            ) : (
              <>
                <Mail size={18} />
                Enviar
              </>
            )}
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 text-slate-300 py-3 rounded-lg font-semibold transition duration-200"
          >
            Cancelar
          </button>
        </div>

        {/* Dica */}
        <p className="text-xs text-slate-500 text-center mt-6 pt-6 border-t border-slate-700">
          O email pode cair na pasta de spam. Peça ao cliente para verificar.
        </p>
      </div>
    </div>
  );
}
