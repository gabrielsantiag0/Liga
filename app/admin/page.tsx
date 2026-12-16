'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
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
}

export default function AdminPage() {
  const { user: authUser, loading: authLoading } = useRequireAuth(['admin']);
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('usuarios');
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);

  // Estados para modais
  const [editingRole, setEditingRole] = useState('');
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
      const res = await fetch('/api/admin/usuarios-list');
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

  const handleEditRole = async () => {
    if (!editingUser || !editingRole) {
      toast.error('Preencha o campo');
      return;
    }
    if (editingUser.email === authUser?.email) {
      toast.error('Você não pode editar sua própria role!');
      return;
    }
    try {
      const res = await fetch('/api/admin/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update-role', userId: editingUser.id, role: editingRole }),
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
      const res = await fetch('/api/admin/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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

  const handleCreateUser = async (email: string, role: string, password: string) => {
    if (!email || !password) {
      toast.error('Preencha todos os campos');
      return;
    }
    const validation = validatePassword(password);
    if (!validation.valid) {
      toast.error('Senha inválida:\n• ' + validation.errors.join('\n• '));
      return;
    }
    try {
      const res = await fetch('/api/admin/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create-user', email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao criar');
      toast.success('Usuário criado com sucesso!');
      fetchUsuarios();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleSaveConfiguracoes = async () => {
    try {
      const res = await fetch('/api/admin/configuracoes', {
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
            <UsuariosTable usuarios={usuarios} loading={loading} currentUserEmail={authUser?.email} onEditRole={(user) => { setEditingUser(user); setEditingRole(user.role); setModalType('edit-role'); }} onResetPassword={(user) => { setEditingUser(user); setNewPassword(''); setConfirmPassword(''); setShowPassword(false); setModalType('reset-password'); }} />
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

      {/* Modais */}
      <ModalEditarRole isOpen={modalType === 'edit-role'} email={editingUser?.email || ''} role={editingRole} onRoleChange={setEditingRole} onConfirm={handleEditRole} onClose={() => { setModalType(null); setEditingUser(null); }} />

      <ModalResetarSenha isOpen={modalType === 'reset-password'} email={editingUser?.email || ''} password={newPassword} confirmPassword={confirmPassword} showPassword={showPassword} onPasswordChange={setNewPassword} onConfirmChange={setConfirmPassword} onShowPassword={() => setShowPassword(!showPassword)} onConfirm={handleResetPassword} onClose={() => { setModalType(null); setEditingUser(null); }} passwordRequirements={validatePassword(newPassword)} />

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
