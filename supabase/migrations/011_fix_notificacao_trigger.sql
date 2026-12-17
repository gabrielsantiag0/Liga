-- Corrigir função de notificação para acessar entrada JSONB corretamente
DROP TRIGGER IF EXISTS trigger_notificacao_cotacao ON public.cotacoes;

CREATE OR REPLACE FUNCTION criar_notificacao_cotacao()
RETURNS TRIGGER AS $$
BEGIN
  -- Inserir notificação para o usuário que criou a cotação
  INSERT INTO public.notificacoes (usuario_id, tipo, titulo, mensagem)
  VALUES (
    NEW.user_id,
    'cotacao',
    'Nova Cotação Criada',
    'Cotação #' || NEW.numero || ' - ' || (NEW.entrada->'marca')::text || ' ' || (NEW.entrada->'modelo')::text
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recriar trigger
CREATE TRIGGER trigger_notificacao_cotacao
  AFTER INSERT ON public.cotacoes
  FOR EACH ROW
  EXECUTE FUNCTION criar_notificacao_cotacao();
