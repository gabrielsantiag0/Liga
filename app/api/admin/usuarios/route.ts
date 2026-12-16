import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, userId, role, password, email } = body;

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
          nome: email.split('@')[0],
          perfil: role || 'vendedor',
        }]);

      if (dbError) throw dbError;

      console.log(`[ADMIN API] ✅ Novo usuário criado: ${email} com role ${role || 'vendedor'}`);
      return NextResponse.json({ success: true, message: 'Usuário criado com sucesso!', userId: authData.user.id });
    }

    if (action === 'update-role') {
      // Atualizar role do usuário na tabela usuarios
      const { error } = await supabase
        .from('usuarios')
        .update({ perfil: role })
        .eq('id', userId);

      if (error) throw error;

      console.log(`[ADMIN API] Role atualizado para ${userId}: ${role}`);
      return NextResponse.json({ success: true, message: 'Role atualizado com sucesso!' });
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
      // Deletar usuário
      const { error } = await supabase.auth.admin.deleteUser(userId);

      if (error) throw error;

      console.log(`[ADMIN API] Usuário deletado: ${userId}`);
      return NextResponse.json({ success: true, message: 'Usuário deletado com sucesso' });
    }

    return NextResponse.json({ error: 'Ação inválida' }, { status: 400 });
  } catch (err: any) {
    console.error('[ADMIN API] Erro:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
