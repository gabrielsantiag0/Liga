-- Create negociacoes table (funnel)
CREATE TABLE negociacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero SERIAL UNIQUE NOT NULL,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  cliente_nome TEXT NOT NULL,
  cliente_celular TEXT NOT NULL,
  cliente_email TEXT NOT NULL,
  veiculo_marca TEXT NOT NULL,
  veiculo_modelo TEXT NOT NULL,
  veiculo_placa TEXT,
  veiculo_uf TEXT NOT NULL,
  cotacao_id UUID REFERENCES cotacoes(id),
  etapa TEXT NOT NULL DEFAULT 'novo_lead'
    CHECK (etapa IN ('novo_lead', 'cotacao', 'em_negociacao', 'venda', 'perdida')),
  vendedor_id UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_negociacoes_vendedor ON negociacoes(vendedor_id);
CREATE INDEX idx_negociacoes_etapa ON negociacoes(etapa);
CREATE INDEX idx_negociacoes_data ON negociacoes(data_criacao DESC);
CREATE INDEX idx_negociacoes_numero ON negociacoes(numero DESC);
