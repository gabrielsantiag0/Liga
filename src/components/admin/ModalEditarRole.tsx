'use client';

import { X } from 'lucide-react';
import { useState } from 'react';

interface ModalEditarRoleProps {
  isOpen: boolean;
  onClose: () => void;
  onSalvar: (novoRole: string) => void;
  roleAtual: string;
}

export default function ModalEditarRole({ isOpen, onClose, onSalvar, roleAtual }: ModalEditarRoleProps) {
  const [role, setRole] = useState(roleAtual);

  if (!isOpen) return null;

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
          <h2 className="text-xl font-bold text-white">Editar Role</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Novo Role</label>
            <select 
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
            >
              <option value="admin">Admin</option>
              <option value="gerente">Gerente</option>
              <option value="vendedor">Vendedor</option>
            </select>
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
            onClick={() => {
              onSalvar(role);
              onClose();
            }}
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-2 rounded font-medium"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
