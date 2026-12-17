-- Adicionar colunas de arquivo à tabela cotacoes
ALTER TABLE cotacoes ADD COLUMN IF NOT EXISTS arquivada BOOLEAN DEFAULT FALSE;
ALTER TABLE cotacoes ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP;

-- Criar índice para melhor performance
CREATE INDEX IF NOT EXISTS idx_cotacoes_arquivada ON cotacoes(arquivada);

-- Criar função para auto-arquivar cotações expiradas (cron job)
CREATE OR REPLACE FUNCTION auto_archive_expired_quotas()
RETURNS void AS $$
BEGIN
  UPDATE cotacoes
  SET arquivada = TRUE, archived_at = NOW()
  WHERE arquivada = FALSE
    AND valida_ate < CURRENT_DATE;
END;
$$ LANGUAGE plpgsql;
