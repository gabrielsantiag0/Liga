import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth/middleware';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function POST(request: NextRequest) {
  try {
    // Verificar autenticação e role de admin
    const { user, error: authError } = await verifyAuth(request);
    if (authError || !user || user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Sem permissão. Apenas admins podem gerenciar usuários.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { action, userId, role, password, email, nome } = body;

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    if (action === 'create-user') {
      // Criar novo usuário com role
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          role: role || 'vendedor',
        },
      });

      if (authError) throw authError;

      // Inserir na tabela usuarios
      const { error: dbError } = await supabase
        .from('usuarios')
        .insert([{
          id: authData.user.id,
          email,
          nome: nome || email.split('@')[0],
          perfil: role || 'vendedor',
          ativo: true,
        }]);

      if (dbError) throw dbError;

      console.log(`[ADMIN API] ✅ Novo usuário criado: ${email} com role ${role || 'vendedor'}`);
      return NextResponse.json({ success: true, message: 'Usuário criado com sucesso!', userId: authData.user.id });
    }

    if (action === 'update-role') {
      // Atualizar role e nome do usuário na tabela usuarios
      const updateData: any = { perfil: role };
      if (nome) updateData.nome = nome;

      const { error } = await supabase
        .from('usuarios')
        .update(updateData)
        .eq('id', userId);

      if (error) throw error;

      console.log(`[ADMIN API] Usuário atualizado ${userId}: Role=${role}, Nome=${nome}`);
      return NextResponse.json({ success: true, message: 'Usuário atualizado com sucesso!' });
    }

    if (action === 'reset-password') {
      // Resetar senha do usuário
      const { data, error } = await supabase.auth.admin.updateUserById(userId, {
        password,
      });

      if (error) throw error;

      console.log(`[ADMIN API] Senha resetada para ${userId}`);
      return NextResponse.json({ success: true, message: 'Senha atualizada com sucesso' });
    }

    if (action === 'delete-user') {
      // Soft delete: Desativar usuário ao invés de deletar
      try {
        // Marcar como inativo na tabela usuarios
        const { error: dbError } = await supabase
          .from('usuarios')
          .update({ ativo: false })
          .eq('id', userId);

        if (dbError) throw dbError;

        console.log(`[ADMIN API] Usuário desativado: ${userId}`);
        return NextResponse.json({ success: true, message: 'Usuário desativado com sucesso!' });
      } catch (err: any) {
        console.error('[ADMIN API] Erro ao desativar:', err);
        throw err;
      }
    }

    if (action === 'restore-user') {
      // Restaurar usuário desativado
      try {
        // Marcar como ativo novamente
        const { error: dbError } = await supabase
          .from('usuarios')
          .update({ ativo: true })
          .eq('id', userId);

        if (dbError) throw dbError;

        console.log(`[ADMIN API] Usuário restaurado: ${userId}`);
        return NextResponse.json({ success: true, message: 'Usuário restaurado com sucesso!' });
      } catch (err: any) {
        console.error('[ADMIN API] Erro ao restaurar:', err);
        throw err;
      }
    }

    return NextResponse.json({ error: 'Ação inválida' }, { status: 400 });
  } catch (err: any) {
    console.error('[ADMIN API] Erro:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
