-- Adicionar política de leitura para negociações
DROP POLICY IF EXISTS negociacoes_select_own ON negociacoes;

CREATE POLICY negociacoes_select_own ON negociacoes FOR SELECT
  USING (vendedor_id = auth.uid() OR auth.jwt() ->> 'role' = 'admin');

-- Permitir que qualquer um leia (para cliente responder proposta)
CREATE POLICY negociacoes_public_read ON negociacoes FOR SELECT
  USING (true);
