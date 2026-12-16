'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

interface ModalNovaLabelaProps {
  isOpen: boolean;
  onClose: () => void;
  onCriar: (regional: string, vicenteDesde: string) => void;
}

const regionais = ['Sudeste', 'Sul', 'Nordeste', 'Centro-Oeste', 'Norte'];

export default function ModalNovaTabela({ isOpen, onClose, onCriar }: ModalNovaLabelaProps) {
  const [regional, setRegional] = useState('');
  const [data, setData] = useState('');

  if (!isOpen) return null;

  const handleCriar = () => {
    if (regional && data) {
      onCriar(regional, data);
      setRegional('');
      setData('');
      onClose();
    }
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
          <h2 className="text-xl font-bold text-white">Criar Nova Tabela</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Regional</label>
            <select 
              value={regional} 
              onChange={(e) => setRegional(e.target.value)}
              className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
            >
              <option value="">Selecione...</option>
              {regionais.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Vigente Desde</label>
            <input 
              type="date" 
              value={data} 
              onChange={(e) => setData(e.target.value)}
              className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button 
            onClick={onClose}
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded"
          >
            Cancelar
          </button>
          <button 
            onClick={handleCriar}
            disabled={!regional || !data}
            className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-500 text-white py-2 rounded font-medium"
          >
            Criar
          </button>
        </div>
      </div>
    </div>
  );
}
