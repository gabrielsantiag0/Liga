-- Adicionar colunas para registrar resposta do cliente
ALTER TABLE negociacoes ADD COLUMN IF NOT EXISTS resposta_cliente TEXT 
  CHECK (resposta_cliente IN ('aceita', 'rejeita', 'nao_respondeu'));

ALTER TABLE negociacoes ADD COLUMN IF NOT EXISTS plano_aceito TEXT;
ALTER TABLE negociacoes ADD COLUMN IF NOT EXISTS data_proposta_enviada TIMESTAMP;
ALTER TABLE negociacoes ADD COLUMN IF NOT EXISTS data_aceitacao TIMESTAMP;
ALTER TABLE negociacoes ADD COLUMN IF NOT EXISTS data_rejeicao TIMESTAMP;
ALTER TABLE negociacoes ADD COLUMN IF NOT EXISTS motivo_rejeicao TEXT;

-- Enable RLS
ALTER TABLE negociacoes ENABLE ROW LEVEL SECURITY;

-- ✅ Política 1: Vendedor vê suas próprias negociações
CREATE POLICY IF NOT EXISTS negociacoes_select_own ON negociacoes FOR SELECT
  USING (vendedor_id = auth.uid() OR auth.jwt() ->> 'role' = 'admin');

-- ✅ Política 2: Vendedor atualiza/deleta suas próprias negociações
CREATE POLICY IF NOT EXISTS negociacoes_update_own ON negociacoes FOR UPDATE
  USING (vendedor_id = auth.uid() OR auth.jwt() ->> 'role' = 'admin');

CREATE POLICY IF NOT EXISTS negociacoes_delete_own ON negociacoes FOR DELETE
  USING (vendedor_id = auth.uid() OR auth.jwt() ->> 'role' = 'admin');

-- ✅ Política 3: Qualquer um pode responder proposta (cliente via email link)
-- A API valida que apenas resposta_cliente, plano_aceito, data_aceitacao, data_rejeicao são atualizados
CREATE POLICY IF NOT EXISTS negociacoes_public_response ON negociacoes FOR UPDATE
  USING (true);  -- Cliente acessa via UUID na URL, API valida
