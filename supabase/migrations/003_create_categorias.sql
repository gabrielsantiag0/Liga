-- Create categorias table
CREATE TABLE categorias (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo_veiculo TEXT NOT NULL,
  desempate INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert data
INSERT INTO categorias (id, nome, tipo_veiculo, desempate) VALUES
('carro', 'Carro', 'carro', 4),
('importado', 'Importado', 'carro', 3),
('caminhonete_especial', 'Caminhonete e Especial', 'carro', 1),
('van', 'Van', 'carro', 2),
('caminhao', 'Caminhão', 'caminhao', 1),
('moto', 'Motocicleta', 'moto', 1);
