# ✅ Setup Checklist - Liga Quotation

## 1️⃣ Supabase - Pegar as Chaves (5 min)

- [ ] Vá em **Settings → API** no Supabase
- [ ] Copie as 3 informações:
  - `Project URL`: `https://kydvzwjohmtpwiazftio.supabase.co`
  - `anon public key`: `sb_publishable_c_...`
  - `service_role secret`: `sb_secret_...`

## 2️⃣ Criar `.env.local` (2 min)

Na pasta `liga-quotation`, crie um arquivo `.env.local` (não commitar!):

```bash
NEXT_PUBLIC_SUPABASE_URL=<Project URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>
SUPABASE_SERVICE_ROLE_KEY=<service_role secret>
```

> ⚠️ Cole aqui apenas os placeholders. As chaves reais vão no `.env.local`
> (fora do Git) e nas Environment Variables da Vercel.

## 3️⃣ Verificar `.gitignore` (1 min)

Certifique-se de que `.env.local` está no `.gitignore`:

```bash
# .gitignore deve ter:
.env.local
```

## 4️⃣ Criar Schema no Supabase (10 min)

Vá para **SQL Editor** no Supabase e roda as migrations em `supabase/migrations/`.

## 5️⃣ Criar Usuários de Teste (5 min)

**Authentication → Users** e cria 3 usuários:

```
1. admin@liga.test / Admin@123456
2. vendedor@liga.test / Vendedor@123456
3. gerente@liga.test / Gerente@123456
```

Depois insere na tabela `usuarios` (SQL):

```sql
INSERT INTO usuarios (id, email, nome, perfil)
SELECT id, email, nome, 'admin'
FROM auth.users WHERE email = 'admin@liga.test';
-- ... etc para os outros
```

## 6️⃣ Confirmar Setup

Quando tudo estiver pronto:
1. `.env.local` com as 3 chaves ✅
2. Schema criado no Supabase ✅
3. Usuários de teste criados ✅
4. `.env.local` no `.gitignore` ✅

**Depois avise que vou começar a implementação da engine!** 🚀
