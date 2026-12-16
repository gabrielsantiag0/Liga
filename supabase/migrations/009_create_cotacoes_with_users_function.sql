-- Função para buscar cotações com informações do usuário
CREATE OR REPLACE FUNCTION get_cotacoes_with_users()
RETURNS TABLE (
  id UUID,
  numero INTEGER,
  entrada JSONB,
  resultado JSONB,
  valida_ate DATE,
  data_calculo TIMESTAMP,
  user_id UUID,
  email TEXT,
  arquivada BOOLEAN,
  archived_at TIMESTAMP
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.numero,
    c.entrada,
    c.resultado,
    c.valida_ate,
    c.data_calculo,
    c.user_id,
    au.email,
    c.arquivada,
    c.archived_at
  FROM public.cotacoes c
  LEFT JOIN auth.users au ON au.id = c.user_id
  ORDER BY c.data_calculo DESC;
END;
$$ LANGUAGE plpgsql;
