-- Adicionar campos à tabela cotacoes para suportar arquivamento
ALTER TABLE cotacoes ADD COLUMN IF NOT EXISTS arquivada BOOLEAN DEFAULT FALSE;
ALTER TABLE cotacoes ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP WITH TIME ZONE;

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_cotacoes_arquivada ON cotacoes(arquivada);
CREATE INDEX IF NOT EXISTS idx_cotacoes_archived_at ON cotacoes(archived_at);

-- Função para atualizar archived_at automaticamente
CREATE OR REPLACE FUNCTION update_archived_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.arquivada IS TRUE AND OLD.arquivada IS FALSE THEN
    NEW.archived_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para executar a função
DROP TRIGGER IF EXISTS trigger_update_archived_at ON cotacoes;
CREATE TRIGGER trigger_update_archived_at
  BEFORE UPDATE ON cotacoes
  FOR EACH ROW
  EXECUTE FUNCTION update_archived_at();
