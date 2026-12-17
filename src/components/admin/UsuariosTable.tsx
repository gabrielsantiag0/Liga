'use client';

import { Edit2, Trash2 } from 'lucide-react';

interface Usuario {
  id: string;
  email: string;
  nome?: string;
  role: string;
  created_at: string;
}

interface UsuariosTableProps {
  usuarios: Usuario[];
  loading: boolean;
  currentUserEmail?: string;
  onEditRole: (user: Usuario) => void;
  onResetPassword: (user: Usuario) => void;
  onDelete: (user: Usuario) => void;
}

export default function UsuariosTable({
  usuarios,
  loading,
  currentUserEmail,
  onEditRole,
  onResetPassword,
  onDelete,
}: UsuariosTableProps) {
  if (loading) return <p className="text-slate-400">Carregando...</p>;
  if (usuarios.length === 0) return <p className="text-slate-400">Nenhum usuário encontrado</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-700">
            <th className="text-left py-3 px-4 text-slate-300 font-semibold">Nome</th>
            <th className="text-left py-3 px-4 text-slate-300 font-semibold">Email</th>
            <th className="text-left py-3 px-4 text-slate-300 font-semibold">Role</th>
            <th className="text-left py-3 px-4 text-slate-300 font-semibold">Criado em</th>
            <th className="text-right py-3 px-4 text-slate-300 font-semibold">Ações</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((user) => (
            <tr key={user.id} className="border-b border-slate-700 hover:bg-slate-700/30 transition">
              <td className="py-3 px-4 text-white font-semibold">{user.nome || 'Sem nome'}</td>
              <td className="py-3 px-4 text-slate-300">{user.email}</td>
              <td className="py-3 px-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  user.role === 'admin' ? 'bg-red-500/20 text-red-300' :
                  user.role === 'gerente' ? 'bg-blue-500/20 text-blue-300' :
                  'bg-slate-600 text-slate-300'
                }`}>
                  {user.role}
                </span>
              </td>
              <td className="py-3 px-4 text-slate-400 text-xs">
                {new Date(user.created_at).toLocaleDateString('pt-BR')}
              </td>
              <td className="py-3 px-4 text-right">
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => onEditRole(user)}
                    disabled={user.email === currentUserEmail}
                    className={`p-2 rounded transition ${
                      user.email === currentUserEmail
                        ? 'text-slate-500 cursor-not-allowed'
                        : 'text-blue-300 hover:bg-blue-500/20'
                    }`}
                    title="Editar usuário"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => onResetPassword(user)}
                    className="px-3 py-1 bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 font-medium rounded text-xs transition"
                  >
                    Senha
                  </button>
                  <button
                    onClick={() => onDelete(user)}
                    disabled={user.email === currentUserEmail}
                    className={`px-3 py-1 font-medium rounded text-xs transition ${
                      user.email === currentUserEmail
                        ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                        : 'bg-red-500/20 hover:bg-red-500/30 text-red-300'
                    }`}
                  >
                    <Trash2 size={14} className="inline mr-1" /> Deletar
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
