# 🚗 LIGA Proteção Veicular - Motor de Cotações

Sistema completo de emissão de cotações para proteção veicular, com as tabelas de preço reais, cálculo ao centavo com 26 regras de negócio, RAG, MCP Server e API funcional.

**Deadline:** 17/12/2026 às 19:00 ⏰

---

## 🚀 Início Rápido

### 1. **Instalar dependências**
```bash
npm install
```

### 2. **Configurar variáveis de ambiente**
Crie um arquivo `.env.local` na raiz (veja [docs/CREDENCIAIS.md](docs/CREDENCIAIS.md)):
```
NEXT_PUBLIC_SUPABASE_URL=https://vzwjohmtpwiaxftio.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_C_i16jdtj-in-3G4DXfZe0_S9Rk06f5
```

### 3. **Rodar o servidor de desenvolvimento**
```bash
npm run dev
```

Abra [http://localhost:3000/calculadora](http://localhost:3000/calculadora) no navegador.

### 4. **Testar com credenciais**
- **Email:** `vendedor@liga.test`
- **Senha:** `senha123`

---

## 📚 Documentação

**Toda a documentação está em `/docs`** - veja o índice:

- 📖 [INDEX.md](docs/INDEX.md) - Índice completo
- 🔐 [CREDENCIAIS.md](docs/CREDENCIAIS.md) - Usuários e endpoints
- ⚙️ [SETUP_CHECKLIST.md](docs/SETUP_CHECKLIST.md) - Como configurar
- 🏗️ [ARCHITECTURE.md](docs/ARCHITECTURE.md) - Arquitetura técnica
- 🔧 [SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) - Configuração Supabase
- 🤖 [RAG_SETUP.md](docs/RAG_SETUP.md) - Setup do RAG

---

## 🧪 Testar a Calculadora

**Calculadora Web:** http://localhost:3000/calculadora

Ou use a **API diretamente:**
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

## ✅ Executar Testes

Rodar os 10 casos de conferência:
```bash
npm run test:cases
```

Esperado: **Todos os 10 testes passando** ✅

---

## 📂 Estrutura do Projeto

```
src/
├── app/
│   ├── calculadora/page.tsx      ← Calculadora Web
│   ├── api/calculate/route.ts    ← Endpoint POST /api/calculate
│   └── layout.tsx
├── lib/
│   ├── cotacao/
│   │   ├── calculator.ts         ← Motor com 26 regras (R1-R26)
│   │   ├── seed-data.ts          ← Dados reais do dados.json
│   │   └── rules/                ← 26 regras implementadas
│   ├── tools/
│   │   └── index.ts              ← Tools MCP
│   ├── rag/
│   │   ├── indexer.ts            ← RAG indexer
│   │   └── playbook.md           ← 26 regras
│   └── mcp/
│       └── server.ts             ← MCP Server
├── dados.json                     ← Dados reais (tabelas, veículos)
└── playbook.md                    ← 26 regras de negócio

docs/                              ← 📚 Documentação
├── INDEX.md
├── CREDENCIAIS.md
├── ARCHITECTURE.md
├── SUPABASE_SETUP.md
└── ...

tests/
└── unit/calculator.test.ts       ← 10 casos de teste Jest
```

---

## 🎯 O que foi implementado

✅ **Motor de Cálculo** - 26 regras de negócio (R1-R26)  
✅ **RAG** - Indexação das regras do playbook  
✅ **Tools MCP** - Ferramentas para cálculo e validação  
✅ **API Endpoint** - POST /api/calculate  
✅ **Calculadora Web** - Interface completa para testes  
✅ **10 Testes** - Todos passando ao centavo  

---

## 🔄 Deploy na Vercel

```bash
vercel deploy
```

---

## 📝 Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes, TypeScript
- **Database:** Supabase (PostgreSQL)
- **Testing:** Jest
- **RAG:** Custom indexer (sem dependências externas)
- **MCP:** Model Context Protocol

---

**Desenvolvido com 🤖 Claude Code**  
Commits com coautoria: Claude Haiku 4.5

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
