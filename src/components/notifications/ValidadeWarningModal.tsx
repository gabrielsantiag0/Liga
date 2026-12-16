'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface CotacaoVencendo {
  numero: number;
  dias_restantes: number;
  valida_ate: string;
}

export default function ValidadeWarningModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [cotacoes, setCotacoes] = useState<CotacaoVencendo[]>([]);

  useEffect(() => {
    if (isOpen) {
      carregarCotacoesVencendo();
    }
  }, [isOpen]);

  const carregarCotacoesVencendo = async () => {
    try {
      const res = await fetch('/api/cotacoes/vencendo');
      const data = await res.json();
      if (data.success) {
        setCotacoes(data.cotacoes || []);
      }
    } catch (err) {
      console.error('[VALIDADE] Erro:', err);
    }
  };

  if (!isOpen || cotacoes.length === 0) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="bg-orange-50 border-b border-orange-200 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            <h3 className="font-bold text-orange-900">Cotações Próximas do Vencimento</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-orange-100 rounded">
            <X className="w-5 h-5 text-orange-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 max-h-96 overflow-y-auto">
          <div className="space-y-3">
            {cotacoes.map(cot => (
              <div key={cot.numero} className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-sm">Proposta #{cot.numero}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Válida até: {new Date(cot.valida_ate).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <span className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded">
                    {cot.dias_restantes}d
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 border-t p-4 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
