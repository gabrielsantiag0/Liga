import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(req: NextRequest) {
  try {
    const { data: notificacoes, error } = await supabase
      .from('notificacoes')
      .select('*')
      .order('criado_em', { ascending: false })
      .limit(20);

    if (error) throw error;

    return NextResponse.json({ success: true, notificacoes });
  } catch (err) {
    console.error('[API/NOTIF] Erro:', err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { notificacaoId } = await req.json();

    const { error } = await supabase
      .from('notificacoes')
      .update({ lida: true })
      .eq('id', notificacaoId);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[API/NOTIF] Erro ao atualizar:', err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { notificacaoId } = await req.json();

    const { error } = await supabase
      .from('notificacoes')
      .delete()
      .eq('id', notificacaoId);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[API/NOTIF] Erro ao deletar:', err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
