-- Atualizar RLS para implementar diferenças entre GERENTE e VENDEDOR

-- ===== COTAÇÕES =====
-- Gerente vê TODAS (seus vendedores)
-- Vendedor vê apenas suas próprias
DROP POLICY IF EXISTS cotacoes_select_own ON cotacoes;

CREATE POLICY cotacoes_select_own ON cotacoes FOR SELECT
  USING (
    usuario_id = auth.uid() OR
    auth.jwt() ->> 'role' = 'admin' OR
    auth.jwt() ->> 'role' = 'gerente'
  );

-- ===== NEGOCIAÇÕES =====
-- Gerente vê TODAS (seus vendedores + leads sem vendedor)
-- Vendedor vê apenas suas próprias
-- Public pode responder (cliente)
DROP POLICY IF EXISTS negociacoes_select_own ON negociacoes;

CREATE POLICY negociacoes_select_own ON negociacoes FOR SELECT
  USING (
    vendedor_id = auth.uid() OR
    auth.jwt() ->> 'role' = 'admin' OR
    auth.jwt() ->> 'role' = 'gerente' OR
    vendedor_id IS NULL
  );

-- ===== NOTIFICAÇÕES =====
-- Cada um vê suas próprias notificações
-- Gerente não vê notificações de vendedores individuais
DROP POLICY IF EXISTS notificacoes_select_own ON notificacoes;

CREATE POLICY notificacoes_select_own ON notificacoes FOR SELECT
  USING (usuario_id = auth.uid() OR auth.jwt() ->> 'role' = 'admin');
