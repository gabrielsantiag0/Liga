-- Criar tabela de notificações
CREATE TABLE IF NOT EXISTS public.notificacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('cotacao', 'validade', 'email')),
  titulo TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  lida BOOLEAN DEFAULT FALSE,
  criado_em TIMESTAMP DEFAULT NOW(),
  atualizado_em TIMESTAMP DEFAULT NOW()
);

-- Criar índices
CREATE INDEX IF NOT EXISTS idx_notificacoes_usuario ON public.notificacoes(usuario_id);
CREATE INDEX IF NOT EXISTS idx_notificacoes_lida ON public.notificacoes(lida);

-- RLS: Usuários só veem suas próprias notificações
ALTER TABLE public.notificacoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications" ON public.notificacoes
  FOR SELECT USING (auth.uid() = usuario_id);

CREATE POLICY "Users can update their own notifications" ON public.notificacoes
  FOR UPDATE USING (auth.uid() = usuario_id);

-- Função para criar notificação quando cotação é salva
CREATE OR REPLACE FUNCTION criar_notificacao_cotacao()
RETURNS TRIGGER AS $$
BEGIN
  -- Inserir notificação para o usuário que criou a cotação
  INSERT INTO public.notificacoes (usuario_id, tipo, titulo, mensagem)
  VALUES (
    NEW.user_id,
    'cotacao',
    'Nova Cotação Criada',
    'Cotação #' || NEW.numero || ' - ' || NEW.entrada->>'marca' || ' ' || NEW.entrada->>'modelo'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para notificar quando cotação é criada
DROP TRIGGER IF EXISTS trigger_notificacao_cotacao ON public.cotacoes;
CREATE TRIGGER trigger_notificacao_cotacao
  AFTER INSERT ON public.cotacoes
  FOR EACH ROW
  EXECUTE FUNCTION criar_notificacao_cotacao();
