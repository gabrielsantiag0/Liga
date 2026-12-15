-- Create bases table
CREATE TABLE bases (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  publico TEXT NOT NULL CHECK (publico IN ('externo', 'interno')),
  regionais TEXT[] NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert data
INSERT INTO bases (id, nome, publico, regionais) VALUES
('ligados-007', 'Ligados 007', 'externo', ARRAY['sul','sudeste','centro_oeste','nordeste','norte']),
('ligados-009', 'Ligados 009', 'externo', ARRAY['sul','sudeste','centro_oeste','nordeste','norte']),
('ligados-041', 'Ligados 041', 'externo', ARRAY['sul','sudeste','centro_oeste','nordeste','norte']),
('ligados-071', 'Ligados 071', 'externo', ARRAY['sul','sudeste','centro_oeste','nordeste','norte']),
('ligados-externos-geral', 'Ligados Externos Geral', 'externo', ARRAY['sul','sudeste','centro_oeste','nordeste','norte']),
('ligados-internos', 'Ligados Internos', 'interno', ARRAY['sul','sudeste','centro_oeste','nordeste','norte']),
('parceiros-a', 'Parceiros A', 'interno', ARRAY['sul','sudeste','centro_oeste','nordeste','norte']),
('parceiros-b', 'Parceiros B', 'interno', ARRAY['sul','sudeste','centro_oeste','nordeste','norte']);
