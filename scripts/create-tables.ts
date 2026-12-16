import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createTables() {
  try {
    console.log('[MIGRATION] Criando tabela cotacoes...');

    const { error } = await supabase.rpc('exec', {
      sql: `
        -- Criar tabela de cotações
        CREATE TABLE IF NOT EXISTS public.cotacoes (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
          marca TEXT NOT NULL,
          modelo TEXT NOT NULL,
          ano_modelo INTEGER NOT NULL,
          uf TEXT NOT NULL,
          valor_fipe_centavos INTEGER NOT NULL,

          -- Resultado da cotação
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

        -- Habilitar RLS
        ALTER TABLE public.cotacoes ENABLE ROW LEVEL SECURITY;

        -- Políticas RLS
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

        -- Índices
        CREATE INDEX IF NOT EXISTS idx_cotacoes_user_id ON public.cotacoes(user_id);
        CREATE INDEX IF NOT EXISTS idx_cotacoes_created_at ON public.cotacoes(created_at DESC);
      `
    });

    if (error) {
      console.error('[MIGRATION] ❌ Erro:', error);
      process.exit(1);
    }

    console.log('[MIGRATION] ✅ Tabela cotacoes criada com sucesso!');
    process.exit(0);
  } catch (err) {
    console.error('[MIGRATION] ❌ Erro fatal:', err);
    process.exit(1);
  }
}

createTables();
