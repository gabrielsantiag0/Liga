-- Função para criar negociação automaticamente quando cotação é salva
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
    NEW.entrada->>'cliente_nome',
    NEW.entrada->>'cliente_email',
    NEW.entrada->>'cliente_celular',
    NEW.entrada->>'marca',
    NEW.entrada->>'modelo',
    NEW.entrada->>'uf',
    'novo_lead'
  )
  ON CONFLICT (cotacao_id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para criar negociação automaticamente
DROP TRIGGER IF EXISTS trigger_auto_negociacao ON public.cotacoes;
CREATE TRIGGER trigger_auto_negociacao
  AFTER INSERT ON public.cotacoes
  FOR EACH ROW
  EXECUTE FUNCTION criar_negociacao_automatica();
