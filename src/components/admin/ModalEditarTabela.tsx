'use client';

import { useState } from 'react';
import { X, Calendar } from 'lucide-react';

interface ModalEditarTabelaProps {
  isOpen: boolean;
  onClose: () => void;
  onSalvar: (regional: string, vicenteAte: string) => void;
  regional?: string;
  vicenteDesde?: string;
}

export default function ModalEditarTabela({ 
  isOpen, 
  onClose, 
  onSalvar,
  regional = 'Sudeste',
  vicenteDesde = '2026-09-29'
}: ModalEditarTabelaProps) {
  const [vicenteAte, setVicenteAte] = useState('');

  if (!isOpen) return null;

  const handleSalvar = () => {
    if (vicenteAte) {
      onSalvar(regional, vicenteAte);
      setVicenteAte('');
      onClose();
    }
  };

  const calcularDias = () => {
    if (!vicenteAte) return 0;
    const inicio = new Date(vicenteDesde);
    const fim = new Date(vicenteAte);
    return Math.floor((fim.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-slate-800 rounded-lg p-6 max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Editar Tabela - {regional}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-700 p-3 rounded">
            <div className="flex items-center gap-2 mb-1">
              <Calendar size={16} className="text-green-400" />
              <p className="text-sm text-gray-400">Data de Início</p>
            </div>
            <p className="text-white font-semibold">{vicenteDesde}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
              <Calendar size={16} className="text-orange-400" />
              Data de Fim (Vigente Até)
            </label>
            <p className="text-xs text-gray-400 mb-2">Até quando esta tabela de preço é válida</p>
            <input 
              type="date" 
              value={vicenteAte} 
              onChange={(e) => setVicenteAte(e.target.value)}
              className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
              min={vicenteDesde}
            />
          </div>

          {vicenteAte && (
            <div className="bg-gradient-to-r from-orange-500/10 to-orange-400/10 border border-orange-500/30 p-3 rounded">
              <p className="text-sm text-gray-300 mb-1">📊 Duração da Tabela:</p>
              <p className="text-orange-400 font-bold text-lg">{calcularDias()} dias de validade</p>
              <p className="text-xs text-gray-400 mt-1">De {vicenteDesde} até {vicenteAte}</p>
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <button 
            onClick={onClose}
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded transition"
          >
            Cancelar
          </button>
          <button 
            onClick={handleSalvar}
            disabled={!vicenteAte}
            className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-500 text-white py-2 rounded font-medium transition"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
