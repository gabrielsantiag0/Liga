'use client';

import { X } from 'lucide-react';
import { useState } from 'react';

interface ModalEditarRoleProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  email: string;
  role: string;
  nome: string;
  onRoleChange: (role: string) => void;
  onNomeChange: (nome: string) => void;
  roleAtual?: string;
}

export default function ModalEditarRole({ isOpen, onClose, onConfirm, role, nome, onRoleChange, onNomeChange }: ModalEditarRoleProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSave = async () => {
    setLoading(true);
    try {
      await onConfirm();
      setShowConfirm(false);
      onClose();
    } finally {
      setLoading(false);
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
          <h2 className="text-xl font-bold text-white">🔄 Editar Role</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {!showConfirm ? (
          <>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Nome</label>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => onNomeChange(e.target.value)}
                  placeholder="João Silva"
                  className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Novo Role</label>
                <select
                  value={role}
                  onChange={(e) => onRoleChange(e.target.value)}
                  className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
                >
                  <option value="admin">👑 Admin</option>
                  <option value="gerente">📊 Gerente</option>
                  <option value="vendedor">💼 Vendedor</option>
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
                onClick={() => setShowConfirm(true)}
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-2 rounded font-medium"
              >
                Próximo
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="bg-slate-700/50 rounded p-4 mb-4 space-y-2">
              <p className="text-slate-300 text-sm">Tem certeza que deseja atualizar:</p>
              <p className="text-slate-300 text-sm">👤 Nome: <span className="font-bold text-blue-400">{nome}</span></p>
              <p className="text-slate-300 text-sm">🔄 Role: <span className="font-bold text-orange-400">{role.toUpperCase()}</span>?</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded"
              >
                Voltar
              </button>
              <button
                onClick={handleSave}
                disabled={loading}
                className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white py-2 rounded font-medium"
              >
                {loading ? '⏳' : '✅'} Confirmar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
