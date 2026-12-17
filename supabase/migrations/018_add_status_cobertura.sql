-- Adicionar coluna de status de cobertura nas negociações
ALTER TABLE negociacoes
ADD COLUMN IF NOT EXISTS status_cobertura TEXT
  CHECK (status_cobertura IN ('coberto', 'fora_da_tabela', 'pendente'))
  DEFAULT 'pendente';

-- Criar índice para melhor performance
CREATE INDEX IF NOT EXISTS idx_negociacoes_status_cobertura ON negociacoes(status_cobertura);
