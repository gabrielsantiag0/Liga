# 👥 Criar Usuários de Teste

## Passo 1: Criar Usuários no Supabase Auth

1. Vá para seu projeto Supabase: https://supabase.com/dashboard
2. Clique em **Authentication** → **Users** (menu esquerdo)
3. Clique em **Add user** (botão verde)

### Usuário 1: Admin
- **Email**: `admin@liga.test`
- **Password**: `Admin@123456`
- Clique em **Create user**

### Usuário 2: Vendedor
- **Email**: `vendedor@liga.test`
- **Password**: `Vendedor@123456`
- Clique em **Create user**

### Usuário 3: Gerente
- **Email**: `gerente@liga.test`
- **Password**: `Gerente@123456`
- Clique em **Create user**

## Passo 2: Inserir na Tabela `usuarios`

1. Vá para **SQL Editor** → **New Query**
2. Cole este SQL e clique em **Run**:

```sql
-- Insert admin
INSERT INTO usuarios (id, email, nome, perfil)
SELECT id, email, 'Admin LIGA', 'admin'
FROM auth.users WHERE email = 'admin@liga.test'
ON CONFLICT (id) DO NOTHING;

-- Insert vendedor
INSERT INTO usuarios (id, email, nome, perfil)
SELECT id, email, 'João Vendedor', 'vendedor'
FROM auth.users WHERE email = 'vendedor@liga.test'
ON CONFLICT (id) DO NOTHING;

-- Insert gerente
INSERT INTO usuarios (id, email, nome, perfil)
SELECT id, email, 'Maria Gerente', 'gerente'
FROM auth.users WHERE email = 'gerente@liga.test'
ON CONFLICT (id) DO NOTHING;
```

## ✅ Verificar

1. Vá para **Table Editor** → **usuarios**
2. Você deve ver 3 linhas com os usuários criados

## 🎉 Pronto!

Agora você tem:
- ✅ `.env.local` com as chaves
- ✅ Schema criado (6 migrations)
- ✅ 3 usuários de teste

**Próximo**: Começar a implementar a **engine de cálculo** (26 regras)! 🚀
