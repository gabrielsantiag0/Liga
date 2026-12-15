# 🗄️ Como Rodar as Migrations no Supabase

## Passo 1: Abra o SQL Editor

1. Vá para seu projeto Supabase: https://supabase.com/dashboard
2. Clique em **SQL Editor** (no menu esquerdo)
3. Clique em **New Query**

## Passo 2: Copie e Cole as Migrations

Copie o conteúdo de cada arquivo SQL abaixo na ordem e clique em **Run**:

### 1️⃣ `001_create_regionais.sql`
- Cria tabela de regiões (Sul, Sudeste, etc)
- Insere os 5 dados padrão

### 2️⃣ `002_create_bases.sql`
- Cria tabela de bases (Ligados 007, 009, etc)
- Insere os 8 dados padrão

### 3️⃣ `003_create_categorias.sql`
- Cria tabela de categorias (Carro, Importado, Moto, etc)
- Insere os 6 dados padrão

### 4️⃣ `004_create_cotacoes.sql`
- Cria tabela de cotações (imutável)
- Cria índices para performance

### 5️⃣ `005_create_negociacoes.sql`
- Cria tabela de negociações (funil)
- Cria índices

### 6️⃣ `006_create_usuarios.sql`
- Cria tabela de usuários
- Referencia auth.users do Supabase

## ✅ Verificar se Correu Bem

Após rodar as 6 migrations, vá em **Table Editor** e você deve ver:
- ✅ regionais (5 linhas)
- ✅ bases (8 linhas)
- ✅ categorias (6 linhas)
- ✅ cotacoes (vazio)
- ✅ negociacoes (vazio)
- ✅ usuarios (vazio)

## Próximo Passo: Criar Usuários de Teste

Depois de rodar as migrations, siga **USERS_SETUP.md** para criar os 3 usuários de teste.
