-- Create cotacoes table (immutable record)
CREATE TABLE cotacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero SERIAL UNIQUE NOT NULL,
  data_calculo TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  entrada JSONB NOT NULL,
  resultado JSONB NOT NULL,
  valida_ate DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_cotacoes_data ON cotacoes(data_calculo DESC);
CREATE INDEX idx_cotacoes_numero ON cotacoes(numero DESC);
CREATE INDEX idx_cotacoes_valida_ate ON cotacoes(valida_ate);
