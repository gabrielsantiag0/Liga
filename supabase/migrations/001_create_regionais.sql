-- Create regionais table
CREATE TABLE regionais (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  ufs TEXT[] NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert data
INSERT INTO regionais (id, nome, ufs) VALUES
('sul', 'Sul', ARRAY['PR','RS','SC']),
('sudeste', 'Sudeste', ARRAY['ES','MG','RJ','SP']),
('centro_oeste', 'Centro-Oeste', ARRAY['DF','GO','MS','MT']),
('nordeste', 'Nordeste', ARRAY['AL','BA','CE','MA','PB','PE','PI','RN','SE']),
('norte', 'Norte', ARRAY['AC','AM','AP','PA','RO','RR','TO']);
