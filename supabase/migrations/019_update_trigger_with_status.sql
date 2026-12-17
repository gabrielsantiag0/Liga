-- Atualizar trigger para incluir status_cobertura
DROP TRIGGER IF EXISTS trigger_auto_create_negociacao ON cotacoes;
DROP FUNCTION IF EXISTS auto_create_negociacao();

CREATE OR REPLACE FUNCTION auto_create_negociacao()
RETURNS TRIGGER AS $$
BEGIN
  -- Determinar status de cobertura baseado no resultado
  DECLARE
    v_status_cobertura TEXT;
  BEGIN
    v_status_cobertura := CASE
      WHEN NEW.resultado->>'status' = 'ok' THEN 'coberto'
      WHEN NEW.resultado->>'status' = 'fora_da_tabela' THEN 'fora_da_tabela'
      ELSE 'pendente'
    END;

    INSERT INTO negociacoes (
      numero,
      cotacao_id,
      vendedor_id,
      cliente_nome,
      cliente_email,
      cliente_celular,
      veiculo_marca,
      veiculo_modelo,
      veiculo_ano,
      veiculo_uf,
      etapa,
      status_cobertura,
      data_criacao,
      updated_at
    ) VALUES (
      NEW.numero,
      NEW.id,
      NEW.usuario_id,
      COALESCE(NEW.entrada->>'cliente_nome', 'Cliente'),
      COALESCE(NEW.entrada->>'cliente_email', 'nao-informado@example.com'),
      COALESCE(NEW.entrada->>'cliente_celular', ''),
      NEW.entrada->>'marca',
      NEW.entrada->>'modelo',
      (NEW.entrada->>'ano_modelo')::INT,
      NEW.entrada->>'uf',
      'novo_lead',
      v_status_cobertura,
      NOW(),
      NOW()
    );
    RETURN NEW;
  END;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_auto_create_negociacao
AFTER INSERT ON cotacoes
FOR EACH ROW
EXECUTE FUNCTION auto_create_negociacao();
