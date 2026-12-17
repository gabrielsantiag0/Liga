'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { fetchWithAuth } from '@/lib/api/client';
import { useRouter } from 'next/navigation';
import { useRequireAuth } from '@/hooks/useAuth';
import { Settings, Users, DollarSign, FileText, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/layout/PageHeader';
import UsuariosTable from '@/components/admin/UsuariosTable';
import ModalEditarRole from '@/components/admin/ModalEditarRole';
import ModalResetarSenha from '@/components/admin/ModalResetarSenha';
import ModalCriarUsuario from '@/components/admin/ModalCriarUsuario';
import TabelasPrecoSection from '@/components/admin/TabelasPrecoSection';
import PlanosSection from '@/components/admin/PlanosSection';
import ConfiguracoesSection from '@/components/admin/ConfiguracoesSection';

type ModalType = null | 'edit-role' | 'reset-password' | 'create-user';

interface Usuario {
  id: string;
  email: string;
  role: string;
  created_at: string;
  ativo?: boolean;
}

export default function AdminPage() {
  const { user: authUser, loading: authLoading } = useRequireAuth(['admin']);
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('usuarios');
  const [usuariosTab, setUsuariosTab] = useState<'ativos' | 'desativados'>('ativos');
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ type: 'restore' | 'delete'; user: Usuario | null }>({ type: 'restore', user: null });

  // Estados para modais
  const [editingRole, setEditingRole] = useState('');
  const [editingNome, setEditingNome] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [newUser, setNewUser] = useState({ email: '', role: 'vendedor', password: '' });
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [configuracoes, setConfiguracoes] = useState({ taxa_participacao: 7, adesao_padrao: 249.99, validade_dias: 7 });

  useEffect(() => {
    if (!authLoading) {
      fetchUsuarios();
    }
  }, [authLoading]);

  const fetchUsuarios = async () => {
    try {
      const res = await fetchWithAuth('/api/admin/usuarios-list');
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      setUsuarios(data.usuarios);
    } catch (err: any) {
      toast.error('Erro ao carregar usuários');
    } finally {
      setLoading(false);
    }
  };

  const validatePassword = (pwd: string): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];
    if (pwd.length < 8) errors.push('Mínimo 8 caracteres');
    if (!/[A-Z]/.test(pwd)) errors.push('1 letra maiúscula');
    if (!/[a-z]/.test(pwd)) errors.push('1 letra minúscula');
    if (!/[0-9]/.test(pwd)) errors.push('1 número');
    if (!/[!@#$%^&*]/.test(pwd)) errors.push('1 caractere especial (!@#$%^&*)');
    return { valid: errors.length === 0, errors };
  };

  const getPasswordRequirements = (pwd: string) => ({
    hasLength: pwd.length >= 8,
    hasUppercase: /[A-Z]/.test(pwd),
    hasLowercase: /[a-z]/.test(pwd),
    hasNumber: /[0-9]/.test(pwd),
    hasSpecial: /[!@#$%^&*]/.test(pwd),
  });

  const handleEditRole = async () => {
    if (!editingUser || !editingRole || !editingNome) {
      toast.error('Preencha todos os campos');
      return;
    }
    if (editingUser.email === authUser?.email) {
      toast.error('Você não pode editar sua própria role!');
      return;
    }
    try {
      const res = await fetchWithAuth('/api/admin/usuarios', {
        method: 'POST',
        body: JSON.stringify({ action: 'update-role', userId: editingUser.id, role: editingRole, nome: editingNome }),
      });
      if (!res.ok) throw new Error('Erro ao atualizar');
      toast.success('Role atualizado!');
      setModalType(null);
      setEditingUser(null);
      fetchUsuarios();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleResetPassword = async () => {
    if (!editingUser || !newPassword || !confirmPassword) {
      toast.error('Preencha todos os campos');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('As senhas não coincidem!');
      return;
    }
    const validation = validatePassword(newPassword);
    if (!validation.valid) {
      toast.error('Senha inválida:\n• ' + validation.errors.join('\n• '));
      return;
    }
    try {
      const res = await fetchWithAuth('/api/admin/usuarios', {
        method: 'POST',
        body: JSON.stringify({ action: 'reset-password', userId: editingUser.id, password: newPassword }),
      });
      if (!res.ok) throw new Error('Erro ao resetar');
      toast.success('Senha atualizada!');
      setModalType(null);
      setEditingUser(null);
      setNewPassword('');
      setConfirmPassword('');
      fetchUsuarios();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleCreateUser = async (nome: string, email: string, role: string, password: string) => {
    if (!nome || !email || !password) {
      toast.error('Preencha todos os campos');
      return;
    }
    const validation = validatePassword(password);
    if (!validation.valid) {
      toast.error('Senha inválida:\n• ' + validation.errors.join('\n• '));
      return;
    }
    try {
      const res = await fetchWithAuth('/api/admin/usuarios', {
        method: 'POST',
        body: JSON.stringify({ action: 'create-user', nome, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao criar');
      toast.success('Usuário criado com sucesso!');
      fetchUsuarios();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDeleteUser = (user: Usuario) => {
    if (user.email === authUser?.email) {
      toast.error('Você não pode deletar sua própria conta!');
      return;
    }
    setConfirmAction({ type: 'delete', user });
  };

  const handleRestoreUser = (user: Usuario) => {
    setConfirmAction({ type: 'restore', user });
  };

  const confirmUserAction = async () => {
    if (!confirmAction.user) return;

    try {
      const res = await fetchWithAuth('/api/admin/usuarios', {
        method: 'POST',
        body: JSON.stringify({
          action: confirmAction.type === 'delete' ? 'delete-user' : 'restore-user',
          userId: confirmAction.user.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const msg = confirmAction.type === 'delete' ? 'Usuário desativado com sucesso!' : 'Usuário restaurado com sucesso!';
      toast.success(msg);
      setConfirmAction({ type: 'restore', user: null });
      fetchUsuarios();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleSaveConfiguracoes = async () => {
    try {
      const res = await fetchWithAuth('/api/admin/configuracoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(configuracoes),
      });
      if (!res.ok) throw new Error('Erro ao salvar');
      toast.success('Configurações salvas!');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleNovaTabela = async (regional: string, vicenteDesde: string) => {
    try {
      console.log('[ADMIN] Criando nova tabela:', { regional, vicenteDesde });
      toast.success(`✅ Tabela ${regional} criada com sucesso!`);
      // TODO: Integrar com API para salvar no banco
      // const res = await fetch('/api/admin/tabelas', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ regional, vicenteDesde }),
      // });
    } catch (err: any) {
      toast.error('Erro ao criar tabela');
    }
  };

  const handleEditarTabela = async (regional: string, vicenteAte: string) => {
    try {
      console.log('[ADMIN] Editando tabela:', { regional, vicenteAte });
      toast.success(`✅ Tabela ${regional} atualizada!`);
      // TODO: Integrar com API para atualizar no banco
      // const res = await fetch('/api/admin/tabelas', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ action: 'update', regional, vicenteAte }),
      // });
    } catch (err: any) {
      toast.error('Erro ao editar tabela');
    }
  };

  const handleNovoPlano = async (plano: any) => {
    try {
      console.log('[ADMIN] Criando novo plano:', plano);
      toast.success(`✅ Plano ${plano.nome} criado com sucesso!`);
      // TODO: Integrar com API para salvar no banco
    } catch (err: any) {
      toast.error('Erro ao criar plano');
    }
  };

  const handleEditarPlano = async (plano: any) => {
    try {
      console.log('[ADMIN] Editando plano:', plano);
      toast.success(`✅ Plano ${plano.nome} atualizado!`);
      // TODO: Integrar com API para atualizar no banco
    } catch (err: any) {
      toast.error('Erro ao editar plano');
    }
  };

  const handleDeletarPlano = async (id: string) => {
    try {
      console.log('[ADMIN] Deletando plano:', id);
      toast.success('✅ Plano deletado com sucesso!');
      // TODO: Integrar com API para deletar no banco
    } catch (err: any) {
      toast.error('Erro ao deletar plano');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950">
      <PageHeader title="Painel Administrativo" userEmail={authUser?.email} />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-4">
          {[{ id: 'usuarios', label: 'Usuários', icon: Users }, { id: 'tabelas', label: 'Tabelas', icon: DollarSign }, { id: 'planos', label: 'Planos', icon: FileText }, { id: 'configuracoes', label: 'Config', icon: Settings }].map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)} className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition whitespace-nowrap ${activeTab === id ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
              <Icon size={18} /> {label}
            </button>
          ))}
        </div>

        {/* Usuários */}
        {activeTab === 'usuarios' && (
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">👥 Usuários ({usuarios.length})</h2>
              <button onClick={() => { setModalType('create-user'); setNewUser({ email: '', role: 'vendedor', password: '' }); setConfirmNewPassword(''); }} className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg flex items-center gap-2">
                <Plus size={18} /> Novo
              </button>
            </div>

            {/* Abas: Ativos e Desativados */}
            <div className="flex gap-4 mb-6 border-b border-slate-700">
              <button
                onClick={() => setUsuariosTab('ativos')}
                className={`pb-3 px-4 font-medium transition ${
                  usuariosTab === 'ativos'
                    ? 'border-b-2 border-orange-500 text-orange-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ✅ Ativos ({usuarios.filter(u => u.ativo !== false).length})
              </button>
              <button
                onClick={() => setUsuariosTab('desativados')}
                className={`pb-3 px-4 font-medium transition ${
                  usuariosTab === 'desativados'
                    ? 'border-b-2 border-orange-500 text-orange-500'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ❌ Desativados ({usuarios.filter(u => u.ativo === false).length})
              </button>
            </div>

            {usuariosTab === 'ativos' && (
              <UsuariosTable usuarios={usuarios.filter(u => u.ativo !== false)} loading={loading} currentUserEmail={authUser?.email} onEditRole={(user) => { setEditingUser(user); setEditingRole(user.role); setEditingNome(user.nome || ''); setModalType('edit-role'); }} onResetPassword={(user) => { setEditingUser(user); setNewPassword(''); setConfirmPassword(''); setShowPassword(false); setModalType('reset-password'); }} onDelete={handleDeleteUser} />
            )}

            {usuariosTab === 'desativados' && (
              <div>
                {usuarios.filter(u => u.ativo === false).length === 0 ? (
                  <div className="text-slate-400 text-center py-8">
                    <p>Nenhum usuário desativado</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-700">
                          <th className="text-left py-3 px-4 text-slate-300 font-semibold">Email</th>
                          <th className="text-left py-3 px-4 text-slate-300 font-semibold">Role</th>
                          <th className="text-left py-3 px-4 text-slate-300 font-semibold">Desativado em</th>
                          <th className="text-right py-3 px-4 text-slate-300 font-semibold">Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usuarios.filter(u => u.ativo === false).map((user) => (
                          <tr key={user.id} className="border-b border-slate-700 hover:bg-slate-700/30 transition">
                            <td className="py-3 px-4 text-white font-semibold">{user.email}</td>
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
                              <button
                                onClick={() => handleRestoreUser(user)}
                                className="px-3 py-1 bg-green-500/20 hover:bg-green-500/30 text-green-300 font-medium rounded text-xs transition"
                              >
                                ✅ Restaurar
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tabelas */}
        {activeTab === 'tabelas' && <TabelasPrecoSection onNovaTabela={handleNovaTabela} onEditarTabela={handleEditarTabela} />}

        {/* Planos */}
        {activeTab === 'planos' && <PlanosSection onNovoPlano={handleNovoPlano} onEditarPlano={handleEditarPlano} onDeletarPlano={handleDeletarPlano} />}

        {/* Configurações */}
        {activeTab === 'configuracoes' && (
          <ConfiguracoesSection
            taxa_participacao={configuracoes.taxa_participacao}
            adesao_padrao={configuracoes.adesao_padrao}
            validade_dias={configuracoes.validade_dias}
            onTaxaChange={(taxa) => setConfiguracoes({ ...configuracoes, taxa_participacao: taxa })}
            onAdesaoChange={(adesao) => setConfiguracoes({ ...configuracoes, adesao_padrao: adesao })}
            onValidadeChange={(validade) => setConfiguracoes({ ...configuracoes, validade_dias: validade })}
            onSave={handleSaveConfiguracoes}
          />
        )}
      </div>

      {/* Modal de Confirmação */}
      {confirmAction.user && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 rounded-lg">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-8 max-w-sm mx-4">
            <h3 className="text-xl font-bold text-white mb-4">
              {confirmAction.type === 'delete' ? '⚠️ Desativar Usuário' : '✅ Restaurar Usuário'}
            </h3>
            <p className="text-slate-300 mb-6">
              {confirmAction.type === 'delete'
                ? `Tem certeza que deseja desativar ${confirmAction.user.email}? Esta ação é reversível e o usuário poderá ser restaurado depois.`
                : `Tem certeza que deseja restaurar ${confirmAction.user.email}? O usuário voltará a ter acesso ao sistema.`}
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmAction({ type: 'restore', user: null })}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition"
              >
                Cancelar
              </button>
              <button
                onClick={confirmUserAction}
                className={`px-4 py-2 font-medium rounded-lg transition text-white ${
                  confirmAction.type === 'delete'
                    ? 'bg-red-500/20 hover:bg-red-500/30 text-red-300'
                    : 'bg-green-500/20 hover:bg-green-500/30 text-green-300'
                }`}
              >
                {confirmAction.type === 'delete' ? 'Desativar' : 'Restaurar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modais */}
      <ModalEditarRole isOpen={modalType === 'edit-role'} email={editingUser?.email || ''} role={editingRole} nome={editingNome} onRoleChange={setEditingRole} onNomeChange={setEditingNome} onConfirm={handleEditRole} onClose={() => { setModalType(null); setEditingUser(null); }} />

      <ModalResetarSenha isOpen={modalType === 'reset-password'} email={editingUser?.email || ''} password={newPassword} confirmPassword={confirmPassword} showPassword={showPassword} onPasswordChange={setNewPassword} onConfirmChange={setConfirmPassword} onShowPassword={() => setShowPassword(!showPassword)} onConfirm={handleResetPassword} onClose={() => { setModalType(null); setEditingUser(null); }} passwordRequirements={getPasswordRequirements(newPassword)} />

      <ModalCriarUsuario
        isOpen={modalType === 'create-user'}
        onCriar={handleCreateUser}
        onClose={() => {
          setModalType(null);
          setNewUser({ email: '', role: 'vendedor', password: '' });
          setConfirmNewPassword('');
        }}
      />
    </div>
  );
}

// Será adicionado logo
