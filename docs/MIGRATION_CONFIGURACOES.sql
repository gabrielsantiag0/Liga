-- Criar tabela de configurações
CREATE TABLE IF NOT EXISTS public.configuracoes (
  id BIGINT PRIMARY KEY DEFAULT 1,
  taxaParticipacao NUMERIC(5,2) NOT NULL DEFAULT 7,
  adesaoPadrao NUMERIC(10,2) NOT NULL DEFAULT 249.99,
  validadeCotacao INTEGER NOT NULL DEFAULT 7,
  taxaMinima NUMERIC(5,2) NOT NULL DEFAULT 5,
  taxaMaxima NUMERIC(5,2) NOT NULL DEFAULT 15,
  limiteValorFipe INTEGER NOT NULL DEFAULT 300000,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Habilitar RLS
ALTER TABLE public.configuracoes ENABLE ROW LEVEL SECURITY;

-- Policy: Todos podem ler
CREATE POLICY "Anyone can read configuracoes" ON public.configuracoes
  FOR SELECT
  USING (true);

-- Policy: Apenas usuários autenticados podem editar
CREATE POLICY "Authenticated users can update configuracoes" ON public.configuracoes
  FOR UPDATE
  USING (auth.role() = 'authenticated');

-- Inserir configuração padrão
INSERT INTO public.configuracoes (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;
