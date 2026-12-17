-- Permitir vendedor_id NULL para cotações "fora da tabela" (leads externos)
ALTER TABLE negociacoes
ALTER COLUMN vendedor_id DROP NOT NULL;

-- Atualizar RLS: Se vendedor_id é NULL = é um lead/prospect (gerente pode ver)
DROP POLICY IF EXISTS negociacoes_select_own ON negociacoes;

CREATE POLICY negociacoes_select_own ON negociacoes FOR SELECT
  USING (
    vendedor_id = auth.uid() OR
    auth.jwt() ->> 'role' = 'admin' OR
    auth.jwt() ->> 'role' = 'gerente' OR
    vendedor_id IS NULL -- Leads externos: gerente e admin veem
  );
