-- Adicionar coluna user_id à tabela cotacoes
ALTER TABLE public.cotacoes
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- Criar índice para melhor performance
CREATE INDEX IF NOT EXISTS idx_cotacoes_user_id ON public.cotacoes(user_id);
