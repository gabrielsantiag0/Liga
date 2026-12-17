-- Corrigir função removendo ON CONFLICT
CREATE OR REPLACE FUNCTION criar_negociacao_automatica()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.negociacoes (
    cotacao_id,
    vendedor_id,
    cliente_nome,
    cliente_email,
    cliente_celular,
    veiculo_marca,
    veiculo_modelo,
    veiculo_uf,
    etapa
  )
  VALUES (
    NEW.id,
    NEW.user_id,
    COALESCE(NEW.entrada->>'cliente_nome', 'Cliente'),
    NEW.entrada->>'cliente_email',
    NEW.entrada->>'cliente_celular',
    NEW.entrada->>'marca',
    NEW.entrada->>'modelo',
    NEW.entrada->>'uf',
    'novo_lead'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
