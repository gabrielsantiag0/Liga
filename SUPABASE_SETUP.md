# Setup Supabase - Motor de Cotações

## 🚀 Passo 1: Criar Conta no Supabase (5 min)

1. Acesse [supabase.com](https://supabase.com)
2. Clique em **"Start your project"** (Sign Up)
3. Faça login com GitHub ou email
4. Crie uma **nova organização** (ex: "LIGA Proteção")
5. Clique em **"New project"**:
   - **Project name**: `liga-quotation` (ou seu nome)
   - **Database password**: Salve essa senha (vai precisar depois)
   - **Region**: `South America (São Paulo)` (ou sua região)
6. Aguarde ~2-3 minutos enquanto o projeto é criado

## 📋 Passo 2: Pegar as Chaves (2 min)

Após a criação, dentro do projeto Supabase:

1. Vá para **Settings** → **API** (canto inferior esquerdo)
2. Você verá duas chaves:

```
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...  (pública, OK commitar)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...  (PRIVADA, NÃO commitar)
```

3. Copie essas três linhas

## 🔧 Passo 3: Configurar Variáveis de Ambiente

1. Na pasta `liga-quotation`, crie um arquivo `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...

# 🔴 PRIVADA - NUNCA COMMITAR
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
```

2. Certifique-se de que `.env.local` está no `.gitignore` ✅

## 🗄️ Passo 4: Criar Schema (Tables)

Volta ao Supabase, vá para **SQL Editor** e cola cada query abaixo:

### 1. Regionais
```sql
CREATE TABLE regionais (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  ufs TEXT[] NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2. Bases
```sql
CREATE TABLE bases (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  publico TEXT NOT NULL CHECK (publico IN ('externo', 'interno')),
  regionais TEXT[] NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3. Categorias
```sql
CREATE TABLE categorias (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo_veiculo TEXT NOT NULL,
  desempate INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 4. Tabelas de Preço
```sql
CREATE TABLE tabelas_preco (
  id TEXT PRIMARY KEY,
  regional_id TEXT NOT NULL REFERENCES regionais(id),
  vigente_desde DATE NOT NULL,
  vigente_ate DATE,
  meta JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(regional_id, vigente_desde)
);

CREATE INDEX idx_tabelas_regional_data 
  ON tabelas_preco(regional_id, vigente_desde);
```

### 5. Planos
```sql
CREATE TABLE planos (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  descricao TEXT,
  tipo_veiculo TEXT NOT NULL,
  ordem INT,
  regionais TEXT[] NOT NULL,
  composicao JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 6. Serviços
```sql
CREATE TABLE servicos (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL,
  descricao TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 7. Adicionais
```sql
CREATE TABLE adicionais (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  preco_centavos INT NOT NULL,
  conflita_com TEXT[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 8. Cotações (Histórico)
```sql
CREATE TABLE cotacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero SERIAL UNIQUE NOT NULL,
  data_calculo TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  entrada JSONB NOT NULL,
  resultado JSONB NOT NULL,
  valida_ate DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_cotacoes_data ON cotacoes(data_calculo DESC);
```

### 9. Negociações (Funil)
```sql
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

CREATE INDEX idx_negociacoes_vendedor ON negociacoes(vendedor_id);
CREATE INDEX idx_negociacoes_etapa ON negociacoes(etapa);
```

### 10. Usuários (Extensão do Auth)
```sql
CREATE TABLE usuarios (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT NOT NULL,
  nome TEXT NOT NULL,
  perfil TEXT NOT NULL DEFAULT 'vendedor'
    CHECK (perfil IN ('vendedor', 'admin', 'gerente')),
  empresa_id TEXT DEFAULT 'liga-padrao',
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_usuarios_perfil ON usuarios(perfil);
CREATE INDEX idx_usuarios_empresa ON usuarios(empresa_id);
```

## 👥 Passo 5: Criar Usuários de Teste

No Supabase, vá para **Authentication** → **Users** e clique em **"Add user"**:

### Usuário 1: Admin
- **Email**: `admin@liga.test`
- **Password**: `Admin@123456` (salve isso!)
- **Custom Metadata**: (deixe em branco)

Depois, na tabela `usuarios` (SQL Editor), insert:
```sql
INSERT INTO usuarios (id, email, nome, perfil, empresa_id)
SELECT id, 'admin@liga.test', 'Admin LIGA', 'admin', 'liga-padrao'
FROM auth.users WHERE email = 'admin@liga.test';
```

### Usuário 2: Vendedor
- **Email**: `vendedor@liga.test`
- **Password**: `Vendedor@123456`

Insert:
```sql
INSERT INTO usuarios (id, email, nome, perfil, empresa_id)
SELECT id, 'vendedor@liga.test', 'João Vendedor', 'vendedor', 'liga-padrao'
FROM auth.users WHERE email = 'vendedor@liga.test';
```

### Usuário 3: Gerente
- **Email**: `gerente@liga.test`
- **Password**: `Gerente@123456`

Insert:
```sql
INSERT INTO usuarios (id, email, nome, perfil, empresa_id)
SELECT id, 'gerente@liga.test', 'Maria Gerente', 'gerente', 'liga-padrao'
FROM auth.users WHERE email = 'gerente@liga.test';
```

## 📊 Passo 6: Seed de Dados (dados.json)

Vou criar um script para isso. Por enquanto, copie os dados do `dados.json` para as tabelas.

**Regional** (regionais):
```sql
INSERT INTO regionais (id, nome, ufs) VALUES
('sul', 'Sul', '["PR","RS","SC"]'),
('sudeste', 'Sudeste', '["ES","MG","RJ","SP"]'),
('centro_oeste', 'Centro-Oeste', '["DF","GO","MS","MT"]'),
('nordeste', 'Nordeste', '["AL","BA","CE","MA","PB","PE","PI","RN","SE"]'),
('norte', 'Norte', '["AC","AM","AP","PA","RO","RR","TO"]');
```

## 🔐 Passo 7: Row-Level Security (RLS)

No Supabase, habilite RLS em todas as tabelas:

1. Vá para **Authentication** → **Policies**
2. Para cada tabela, clique em **Enable RLS**
3. Crie policies:

**Exemplo para negociacoes** (vendedor vê só suas):
```sql
CREATE POLICY "vendedor_vê_suas_negociacoes"
  ON negociacoes
  USING (vendedor_id = auth.uid());
```

**Exemplo para cotacoes** (pública via UUID):
```sql
CREATE POLICY "cotacoes_leitura_publica"
  ON cotacoes
  USING (true);  -- Qualquer um acessa (proposta é pública)
```

## ✅ Pronto!

Envie para mim (ou salve):
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

Usuários de teste:
- admin@liga.test / Admin@123456
- vendedor@liga.test / Vendedor@123456
- gerente@liga.test / Gerente@123456
```

Depois de confirmar que tudo está certo, vou:
1. Integrar no código (Supabase client)
2. Seed dos dados completos
3. Implementar a engine
