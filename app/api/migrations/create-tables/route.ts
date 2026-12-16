import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function POST(request: Request) {
  try {
    console.log('[API] Criando tabelas...');

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    // Executar SQL direto
    const { data, error } = await supabase.rpc('exec', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.cotacoes (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
          marca TEXT NOT NULL,
          modelo TEXT NOT NULL,
          ano_modelo INTEGER NOT NULL,
          uf TEXT NOT NULL,
          valor_fipe_centavos INTEGER NOT NULL,
          status TEXT NOT NULL DEFAULT 'pendente',
          regional TEXT,
          categoria TEXT,
          plano_selecionado TEXT,
          mensalidade_centavos INTEGER,
          adesao_centavos INTEGER,
          cupom_pct INTEGER DEFAULT 0,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
        );

        ALTER TABLE public.cotacoes ENABLE ROW LEVEL SECURITY;

        CREATE POLICY IF NOT EXISTS "Users can view their own quotations"
          ON public.cotacoes
          FOR SELECT
          USING (auth.uid() = user_id);

        CREATE POLICY IF NOT EXISTS "Users can insert their own quotations"
          ON public.cotacoes
          FOR INSERT
          WITH CHECK (auth.uid() = user_id);

        CREATE POLICY IF NOT EXISTS "Users can update their own quotations"
          ON public.cotacoes
          FOR UPDATE
          USING (auth.uid() = user_id);

        CREATE INDEX IF NOT EXISTS idx_cotacoes_user_id ON public.cotacoes(user_id);
        CREATE INDEX IF NOT EXISTS idx_cotacoes_created_at ON public.cotacoes(created_at DESC);
      `
    });

    if (error) {
      console.error('[API] ❌ Erro:', error);
      return Response.json({ error: error.message }, { status: 500 });
    }

    console.log('[API] ✅ Tabelas criadas!');
    return Response.json({ success: true, message: 'Tabelas criadas com sucesso!' });
  } catch (err: any) {
    console.error('[API] ❌ Erro:', err.message);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
