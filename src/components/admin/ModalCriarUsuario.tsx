'use client';

import { useState } from 'react';
import { X, Eye, EyeOff } from 'lucide-react';

interface ModalCriarUsuarioProps {
  isOpen: boolean;
  onClose: () => void;
  onCriar: (nome: string, email: string, role: string, senha: string) => void;
}

export default function ModalCriarUsuario({ isOpen, onClose, onCriar }: ModalCriarUsuarioProps) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('vendedor');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [showSenha, setShowSenha] = useState(false);
  const [showConfirmar, setShowConfirmar] = useState(false);

  if (!isOpen) return null;

  const validarSenha = (s: string) => {
    return s.length >= 8 && /[A-Z]/.test(s) && /[a-z]/.test(s) && /[0-9]/.test(s) && /[!@#$%^&*]/.test(s);
  };

  const podeCrear = nome && email && senha && confirmar && validarSenha(senha) && senha === confirmar;

  const handleCriar = () => {
    if (podeCrear) {
      onCriar(nome, email, role, senha);
      setNome('');
      setEmail('');
      setSenha('');
      setConfirmar('');
      setShowSenha(false);
      setShowConfirmar(false);
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-slate-800 rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Criar Novo Usuário</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Nome Completo</label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="João Silva"
              className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="usuario@empresa.com"
              className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Role</label>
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

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Senha</label>
            <div className="relative">
              <input 
                type={showSenha ? "text" : "password"}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600 pr-10"
              />
              <button 
                onClick={() => setShowSenha(!showSenha)}
                className="absolute right-3 top-2.5 text-gray-400"
              >
                {showSenha ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Confirmar Senha</label>
            <div className="relative">
              <input 
                type={showConfirmar ? "text" : "password"}
                value={confirmar}
                onChange={(e) => setConfirmar(e.target.value)}
                className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600 pr-10"
              />
              <button 
                onClick={() => setShowConfirmar(!showConfirmar)}
                className="absolute right-3 top-2.5 text-gray-400"
              >
                {showConfirmar ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {senha && (
            <div className="bg-slate-700 p-3 rounded text-sm">
              <p className="text-gray-300 mb-2">Requisitos:</p>
              <div className="space-y-1">
                <p className={senha.length >= 8 ? 'text-green-400' : 'text-red-400'}>✓ Mínimo 8 caracteres</p>
                <p className={/[A-Z]/.test(senha) ? 'text-green-400' : 'text-red-400'}>✓ 1 letra maiúscula</p>
                <p className={/[a-z]/.test(senha) ? 'text-green-400' : 'text-red-400'}>✓ 1 letra minúscula</p>
                <p className={/[0-9]/.test(senha) ? 'text-green-400' : 'text-red-400'}>✓ 1 número</p>
                <p className={/[!@#$%^&*]/.test(senha) ? 'text-green-400' : 'text-red-400'}>✓ 1 caractere especial</p>
                <p className={senha === confirmar && confirmar ? 'text-green-400' : 'text-red-400'}>✓ Senhas coincidem</p>
              </div>
            </div>
          )}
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
            disabled={!podeCrear}
            className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-500 text-white py-2 rounded font-medium"
          >
            Criar
          </button>
        </div>
      </div>
    </div>
  );
}
