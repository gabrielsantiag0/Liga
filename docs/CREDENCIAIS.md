# 🔐 Credenciais de Teste - LIGA Proteção Veicular

## 📱 Acesso ao Aplicativo

**URL:** http://localhost:3000

### Usuários de Teste

#### 1️⃣ Vendedor (Pode fazer cotações)
- **Email:** `vendedor@liga.test`
- **Senha:** `vendedor123`
- **Acesso:** Dashboard, Nova Negociação, Calculadora

#### 2️⃣ Gerente (Pode gerenciar equipe)
- **Email:** `gerente@liga.test`
- **Senha:** `gerente123`
- **Acesso:** Dashboard, Relatórios, Gestão de Vendedores

#### 3️⃣ Administrador (Pode fazer cotações + configurar tabelas)
- **Email:** `admin@liga.test`
- **Senha:** `admin123`
- **Acesso:** Todas as funcionalidades + Configuração

---

## 🔧 Variáveis de Ambiente

Arquivo: `.env.local`

```
NEXT_PUBLIC_SUPABASE_URL=<url do projeto Supabase>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon / publishable key>
SUPABASE_SERVICE_ROLE_KEY=<service role key — NUNCA commitar>
RESEND_API_KEY=<api key do Resend>
RESEND_FROM_EMAIL=onboarding@resend.dev
```

> ⚠️ Os valores reais ficam em `.env.local` (fora do Git) e nas Environment
> Variables da Vercel. Nunca escreva chaves neste arquivo.

---

## 🧪 Teste Rápido da Calculadora

**URL:** http://localhost:3000/calculadora

### Caso P01 (Teste Básico)
```json
{
  "data": "2026-12-14",
  "base": "SP-01",
  "uf": "SP",
  "tipo": "carro",
  "marca": "Hyundai",
  "modelo": "Creta Attitude 1.6",
  "ano_modelo": 2018,
  "valor_fipe_centavos": 7782900
}
```

**Resultado Esperado:**
- Essencial: R$ 275,05
- Principal: R$ 329,05
- Participação: R$ 5.448,03 (7% da FIPE)

---

## 🛠️ API Endpoint

**URL:** `POST http://localhost:3000/api/calculate`

### Exemplo com cURL
```bash
curl -X POST http://localhost:3000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "data": "2026-12-14",
    "base": "SP-01",
    "uf": "SP",
    "tipo": "carro",
    "marca": "Hyundai",
    "modelo": "Creta Attitude 1.6",
    "ano_modelo": 2018,
    "valor_fipe_centavos": 7782900
  }'
```

---

## 📊 10 Casos de Teste (dados.json)

Todos os casos estão em `dados.json` → `casos_de_conferencia`

| Caso | Veículo | FIPE | Plano Esperado | Valor Esperado |
|------|---------|------|---|---|
| P01 | Hyundai Creta 1.6 | R$ 77.829,00 | Essencial | R$ 275,05 |
| P02 | Renault Clio 1.0 | R$ 15.000,00 | Essencial | R$ 82,00 |
| P03 | Jeep COMPASS | R$ 99.388,00 | Principal | R$ 495,40 |
| P04 | Ford Ranger 2.3 | R$ 49.985,00 | Principal | R$ 197,83 |
| P05 | HONDA CB 500F | R$ 29.465,00 | Motocicleta | R$ 165,00 |
| P06 | BMW X2 | R$ 167.368,00 | Fora da tabela | Acima do teto |
| P07 | Toyota ETIOS | R$ 42.985,00 | Essencial | R$ 260,94 |
| P08 | Mercedes CLA-200 | R$ 92.361,00 | Principal | R$ 482,40 |
| P09 | BYD Dolphin | R$ 115.975,00 | Fora da tabela | Sem plano |
| P10 | VW Polo | R$ 90.954,00 | Essencial (10% desconto) | R$ 238,20 |

---

## 🗂️ Estrutura de Arquivos Importantes

```
src/
├── app/
│   ├── calculadora/page.tsx      ← Calculadora Web
│   ├── api/
│   │   └── calculate/route.ts    ← Endpoint POST
│   └── layout.tsx
├── lib/
│   ├── cotacao/
│   │   ├── calculator.ts         ← Motor de cálculo (R1-R26)
│   │   ├── seed-data.ts          ← Dados reais do dados.json
│   │   └── rules/                ← 26 regras de negócio
│   ├── tools/
│   │   └── index.ts              ← Tools MCP
│   ├── rag/
│   │   ├── indexer.ts            ← RAG indexer
│   │   └── playbook.md           ← 26 regras
│   └── mcp/
│       └── server.ts             ← MCP Server
├── dados.json                     ← Dados reais (tabelas, veículos, casos)
└── playbook.md                    ← 26 regras de negócio

tests/
└── unit/
    └── calculator.test.ts        ← 10 casos de teste Jest
```

---

## ✅ Checklist de Testes

- [x] ✅ Login funciona com Supabase
- [x] ✅ UI Premium com Poppins + Tailwind CSS
- [x] ✅ Faz login com `admin@liga.test` / `admin123`
- [ ] Acessa calculadora: http://localhost:3000/calculadora
- [ ] Calcula P01 e resultado bate ao centavo
- [ ] API endpoint funciona: POST /api/calculate
- [ ] Todos os 10 casos passam: `npm run test:cases`
- [ ] Sem erro de compilação do Next.js
- [ ] RAG busca as 26 regras corretamente
- [ ] Dashboard mostra dados do usuário logado

---

## 🚀 Próximos Passos

1. Testar calculadora em http://localhost:3000/calculadora
2. Verificar API endpoint com cURL
3. Rodar testes: `npm run test:cases`
4. Implementar UI completa (Nova Negociação, Proposta, Funil)
5. Deploy na Vercel
6. Criar manual de uso com screenshots

---

**Última atualização:** 15/12/2026 às 18:00
**Status:** ✅ Login + Calculadora + RAG + Tools + API prontos + UI Premium com Poppins
**Deadline:** 17/12/2026 às 19:00 ⏰

