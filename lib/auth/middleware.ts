import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export type UserRole = 'admin' | 'gerente' | 'vendedor';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

export async function verifyAuth(request: NextRequest): Promise<{ user: AuthUser | null; error: string | null }> {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return { user: null, error: 'Token não fornecido' };
    }

    const token = authHeader.substring(7);
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      return { user: null, error: 'Token inválido' };
    }

    // Buscar role do usuário
    const { data: userData, error: userError } = await supabase
      .from('usuarios')
      .select('perfil')
      .eq('id', user.id)
      .single();

    if (userError || !userData) {
      return { user: null, error: 'Usuário não encontrado' };
    }

    return {
      user: {
        id: user.id,
        email: user.email || '',
        role: (userData.perfil || 'vendedor') as UserRole,
      },
      error: null,
    };
  } catch (err) {
    console.error('[AUTH] Erro ao verificar token:', err);
    return { user: null, error: 'Erro ao verificar autenticação' };
  }
}

export function requireAuth(allowedRoles?: UserRole[]) {
  return async (request: NextRequest, handler: (user: AuthUser) => Promise<NextResponse>) => {
    const { user, error } = await verifyAuth(request);

    if (error || !user) {
      return NextResponse.json(
        { success: false, error: error || 'Não autenticado' },
        { status: 401 }
      );
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return NextResponse.json(
        { success: false, error: 'Sem permissão' },
        { status: 403 }
      );
    }

    return handler(user);
  };
}
