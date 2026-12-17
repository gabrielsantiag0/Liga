-- Add nome field to usuarios table
ALTER TABLE usuarios ADD COLUMN nome TEXT;

-- Add constraint to make it not null with default
ALTER TABLE usuarios
  ALTER COLUMN nome SET NOT NULL,
  ALTER COLUMN nome SET DEFAULT 'Usuário Sem Nome';

-- Update existing users without names
UPDATE usuarios SET nome = 'Usuário Sem Nome' WHERE nome IS NULL;

-- Add comment
COMMENT ON COLUMN usuarios.nome IS 'Nome completo do usuário';
